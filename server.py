"""
Talent Scout Hub - Flask Backend Server
Requires: pip install flask flask-cors pymongo flask-jwt-extended bcrypt
Run: python server.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta
from collections import Counter
import bcrypt
import os

app = Flask(__name__)
CORS(app)

# Configuration
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)
jwt = JWTManager(app)

# MongoDB Connection
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/')
client = MongoClient(MONGO_URI)
db = client['recruit_survey']

# Collections
users_col = db['users']
candidates_col = db['candidates']
jobs_col = db['jobs']
applications_col = db['applications']
surveys_col = db['surveys']
survey_responses_col = db['survey_responses']
feedback_col = db['feedback']
notifications_col = db['notifications']
activity_col = db['activity_log']


def serialize_doc(doc):
    """Convert MongoDB document to JSON-serializable dict."""
    if doc is None:
        return None
    doc['_id'] = str(doc['_id'])
    return doc


def log_activity(user, action):
    """Log user activity."""
    activity_col.insert_one({
        'user': user,
        'action': action,
        'date': datetime.utcnow().isoformat()
    })


def parse_iso_datetime(value):
    """Best-effort ISO timestamp parser for legacy stored strings."""
    if not value or not isinstance(value, str):
        return None

    normalized = value.replace('Z', '+00:00')
    try:
        return datetime.fromisoformat(normalized)
    except ValueError:
        return None


# ==================== AUTH ====================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    if users_col.find_one({'email': data['email']}):
        return jsonify({'message': 'Email already registered'}), 400

    hashed = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
    user = {
        'fullname': data['fullname'],
        'email': data['email'],
        'password': hashed,
        'role': data.get('role', 'candidate'),
        'created_at': datetime.utcnow().isoformat()
    }
    result = users_col.insert_one(user)
    token = create_access_token(identity=str(result.inserted_id))

    log_activity(data['fullname'], f"Registered as {data.get('role', 'candidate')}")

    return jsonify({
        'token': token,
        'user': {
            'id': str(result.inserted_id),
            'fullname': data['fullname'],
            'email': data['email'],
            'role': data.get('role', 'candidate')
        }
    }), 201


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    user = users_col.find_one({'email': data['email']})

    if not user or not bcrypt.checkpw(data['password'].encode('utf-8'), user['password']):
        return jsonify({'message': 'Invalid credentials'}), 401

    token = create_access_token(identity=str(user['_id']))

    return jsonify({
        'token': token,
        'user': {
            'id': str(user['_id']),
            'fullname': user['fullname'],
            'email': user['email'],
            'role': user['role']
        }
    })


# ==================== CANDIDATES ====================

@app.route('/api/candidates/profile', methods=['POST'])
@jwt_required()
def submit_profile():
    data = request.json
    user_id = get_jwt_identity()
    data['user_id'] = user_id
    data['status'] = 'applied'
    data['created_at'] = datetime.utcnow().isoformat()

    result = candidates_col.insert_one(data)
    log_activity(data.get('fullname', 'Candidate'), 'Submitted profile')

    # Create notification
    notifications_col.insert_one({
        'user_id': user_id,
        'message': 'Your profile has been submitted successfully.',
        'read': False,
        'date': datetime.utcnow().isoformat()
    })

    return jsonify({'message': 'Profile submitted', 'id': str(result.inserted_id)}), 201


@app.route('/api/candidates', methods=['GET'])
@jwt_required()
def get_candidates():
    filters = {}
    if request.args.get('department'):
        filters['department'] = request.args['department']
    if request.args.get('status'):
        filters['status'] = request.args['status']
    if request.args.get('skill'):
        filters['skills'] = {'$regex': request.args['skill'], '$options': 'i'}

    candidates = [serialize_doc(c) for c in candidates_col.find(filters)]
    return jsonify(candidates)


@app.route('/api/candidates/<candidate_id>', methods=['GET'])
@jwt_required()
def get_candidate(candidate_id):
    candidate = candidates_col.find_one({'_id': ObjectId(candidate_id)})
    if not candidate:
        return jsonify({'message': 'Candidate not found'}), 404
    return jsonify(serialize_doc(candidate))


@app.route('/api/candidates/<candidate_id>/status', methods=['PATCH'])
@jwt_required()
def update_candidate_status(candidate_id):
    data = request.json
    new_status = data['status']
    candidates_col.update_one(
        {'_id': ObjectId(candidate_id)},
        {'$set': {'status': new_status, 'updated_at': datetime.utcnow().isoformat()}}
    )

    candidate = candidates_col.find_one({'_id': ObjectId(candidate_id)})
    if candidate:
        notifications_col.insert_one({
            'user_id': candidate.get('user_id'),
            'message': f"Your application status has been updated to: {new_status}",
            'read': False,
            'date': datetime.utcnow().isoformat()
        })
        log_activity('HR', f"Updated {candidate.get('fullname', 'candidate')} status to {new_status}")

    return jsonify({'message': 'Status updated'})


# ==================== JOBS ====================

@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    jobs = [serialize_doc(j) for j in jobs_col.find()]
    return jsonify(jobs)


@app.route('/api/jobs', methods=['POST'])
@jwt_required()
def create_job():
    data = request.json
    data['status'] = 'open'
    data['created_at'] = datetime.utcnow().isoformat()
    result = jobs_col.insert_one(data)
    log_activity('Admin', f"Created job posting: {data.get('title', 'Unknown')}")
    return jsonify({'message': 'Job created', 'id': str(result.inserted_id)}), 201


@app.route('/api/jobs/apply', methods=['POST'])
@jwt_required()
def apply_job():
    data = request.json
    user_id = get_jwt_identity()
    data['user_id'] = user_id
    data['status'] = 'applied'
    data['applied_at'] = datetime.utcnow().isoformat()

    result = applications_col.insert_one(data)

    notifications_col.insert_one({
        'user_id': user_id,
        'message': f"Your application for {data.get('jobTitle', 'the position')} has been received.",
        'read': False,
        'date': datetime.utcnow().isoformat()
    })

    return jsonify({'message': 'Application submitted', 'id': str(result.inserted_id)}), 201


# ==================== SURVEYS ====================

@app.route('/api/surveys', methods=['GET'])
@jwt_required()
def get_surveys():
    surveys = [serialize_doc(s) for s in surveys_col.find()]
    return jsonify(surveys)


@app.route('/api/surveys', methods=['POST'])
@jwt_required()
def create_survey():
    data = request.json
    data['created_at'] = datetime.utcnow().isoformat()
    result = surveys_col.insert_one(data)
    log_activity('Admin', f"Created survey question")
    return jsonify({'message': 'Survey question created', 'id': str(result.inserted_id)}), 201


@app.route('/api/surveys/respond', methods=['POST'])
@jwt_required()
def submit_survey_response():
    data = request.json
    user_id = get_jwt_identity()
    data['user_id'] = user_id
    data['submitted_at'] = datetime.utcnow().isoformat()

    result = survey_responses_col.insert_one(data)

    notifications_col.insert_one({
        'user_id': user_id,
        'message': 'Your survey responses have been submitted.',
        'read': False,
        'date': datetime.utcnow().isoformat()
    })

    return jsonify({'message': 'Survey response submitted', 'id': str(result.inserted_id)}), 201


# ==================== FEEDBACK ====================

@app.route('/api/feedback', methods=['POST'])
@jwt_required()
def submit_feedback():
    data = request.json
    interviewer_id = get_jwt_identity()
    data['interviewer_id'] = interviewer_id
    data['submitted_at'] = datetime.utcnow().isoformat()

    result = feedback_col.insert_one(data)
    log_activity('Interviewer', f"Submitted feedback for candidate {data.get('candidate_id', 'unknown')}")

    return jsonify({'message': 'Feedback submitted', 'id': str(result.inserted_id)}), 201


@app.route('/api/feedback', methods=['GET'])
@jwt_required()
def get_feedback():
    filters = {}
    if request.args.get('candidate_id'):
        filters['candidate_id'] = request.args['candidate_id']

    feedback = [serialize_doc(f) for f in feedback_col.find(filters)]
    return jsonify(feedback)


# ==================== REPORTS ====================

@app.route('/api/reports', methods=['GET'])
@jwt_required()
def get_reports():
    total = candidates_col.count_documents({})
    shortlisted = candidates_col.count_documents({'status': 'shortlisted'})
    rejected = candidates_col.count_documents({'status': 'rejected'})
    selected = candidates_col.count_documents({'status': 'selected'})
    on_hold = candidates_col.count_documents({'status': 'on_hold'})
    under_review = candidates_col.count_documents({'status': 'under_review'})

    # Department breakdown
    pipeline = [{'$group': {'_id': '$department', 'count': {'$sum': 1}}}]
    dept_breakdown = [{'department': d['_id'], 'count': d['count']} for d in candidates_col.aggregate(pipeline)]

    # Average survey score
    avg_score_pipeline = [{'$group': {'_id': None, 'avg': {'$avg': '$score'}}}]
    avg_result = list(survey_responses_col.aggregate(avg_score_pipeline))
    avg_score = round(avg_result[0]['avg'], 1) if avg_result and avg_result[0].get('avg') else 0

    # Monthly application trend for the last 6 months
    now = datetime.utcnow()
    month_buckets = []
    year = now.year
    month = now.month
    for _ in range(6):
        month_buckets.append((year, month))
        month -= 1
        if month == 0:
            month = 12
            year -= 1
    month_buckets.reverse()

    monthly_counts = {(y, m): 0 for y, m in month_buckets}
    for candidate in candidates_col.find({}, {'created_at': 1, 'applied_at': 1}):
        timestamp = parse_iso_datetime(candidate.get('created_at')) or parse_iso_datetime(candidate.get('applied_at'))
        if timestamp is None:
            continue
        bucket = (timestamp.year, timestamp.month)
        if bucket in monthly_counts:
            monthly_counts[bucket] += 1

    monthly_trend = [
        {
            'month': datetime(year=y, month=m, day=1).strftime('%b'),
            'applicants': monthly_counts[(y, m)]
        }
        for y, m in month_buckets
    ]

    # Hiring source analysis across known source fields
    source_counts = Counter()
    for candidate in candidates_col.find({}, {'source': 1, 'hiringSource': 1, 'referralSource': 1}):
        source = candidate.get('source') or candidate.get('hiringSource') or candidate.get('referralSource')
        if isinstance(source, str) and source.strip():
            source_counts[source.strip()] += 1

    if not source_counts:
        for application in applications_col.find({}, {'source': 1, 'hiringSource': 1, 'referralSource': 1}):
            source = application.get('source') or application.get('hiringSource') or application.get('referralSource')
            if isinstance(source, str) and source.strip():
                source_counts[source.strip()] += 1

    hiring_source_analysis = [
        {'source': source, 'count': count}
        for source, count in source_counts.most_common()
    ]

    return jsonify({
        'totalApplicants': total,
        'shortlisted': shortlisted,
        'rejected': rejected,
        'selected': selected,
        'onHold': on_hold,
        'underReview': under_review,
        'avgSurveyScore': avg_score,
        'departmentBreakdown': dept_breakdown,
        'monthlyTrend': monthly_trend,
        'hiringSourceAnalysis': hiring_source_analysis,
    })


# ==================== NOTIFICATIONS ====================

@app.route('/api/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    user_id = get_jwt_identity()
    notifs = [serialize_doc(n) for n in notifications_col.find({'user_id': user_id}).sort('date', -1)]
    return jsonify(notifs)


@app.route('/api/notifications/<notif_id>/read', methods=['PATCH'])
@jwt_required()
def mark_notification_read(notif_id):
    notifications_col.update_one(
        {'_id': ObjectId(notif_id)},
        {'$set': {'read': True}}
    )
    return jsonify({'message': 'Marked as read'})


# ==================== ADMIN ====================

@app.route('/api/admin/users', methods=['GET'])
@jwt_required()
def get_users():
    users = []
    for u in users_col.find({}, {'password': 0}):
        users.append(serialize_doc(u))
    return jsonify(users)


@app.route('/api/admin/users/<user_id>/role', methods=['PATCH'])
@jwt_required()
def update_user_role(user_id):
    data = request.json
    users_col.update_one(
        {'_id': ObjectId(user_id)},
        {'$set': {'role': data['role']}}
    )
    log_activity('Admin', f"Updated user {user_id} role to {data['role']}")
    return jsonify({'message': 'Role updated'})


@app.route('/api/admin/users/<user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    users_col.delete_one({'_id': ObjectId(user_id)})
    log_activity('Admin', f"Deleted user {user_id}")
    return jsonify({'message': 'User deleted'})


@app.route('/api/admin/activity', methods=['GET'])
@jwt_required()
def get_activity():
    activities = [serialize_doc(a) for a in activity_col.find().sort('date', -1).limit(50)]
    return jsonify(activities)


# ==================== RUN SERVER ====================

if __name__ == '__main__':
    # Create indexes
    users_col.create_index('email', unique=True)
    candidates_col.create_index('user_id')
    notifications_col.create_index('user_id')

    print("Talent Scout Hub API running on http://localhost:5000")
    app.run(debug=True, port=5000)
