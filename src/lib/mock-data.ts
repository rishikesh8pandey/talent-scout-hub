export const mockCandidates = [
  { id: '1', fullname: 'Aarav Sharma', email: 'aarav@mail.com', education: 'B.Tech CS', experience: '3 years', skills: 'React, Node.js, Python', currentCompany: 'TechCorp', expectedSalary: '12 LPA', noticePeriod: '30 days', status: 'applied', department: 'Engineering', role: 'Frontend Developer' },
  { id: '2', fullname: 'Priya Patel', email: 'priya@mail.com', education: 'M.Tech AI', experience: '5 years', skills: 'Python, ML, TensorFlow', currentCompany: 'DataInc', expectedSalary: '18 LPA', noticePeriod: '60 days', status: 'shortlisted', department: 'Data Science', role: 'ML Engineer' },
  { id: '3', fullname: 'Rahul Verma', email: 'rahul@mail.com', education: 'BCA', experience: '2 years', skills: 'Java, Spring Boot', currentCompany: 'WebSoft', expectedSalary: '8 LPA', noticePeriod: '15 days', status: 'interview', department: 'Engineering', role: 'Backend Developer' },
  { id: '4', fullname: 'Sneha Gupta', email: 'sneha@mail.com', education: 'MBA HR', experience: '4 years', skills: 'Recruitment, Excel, SAP', currentCompany: 'HRPro', expectedSalary: '10 LPA', noticePeriod: '30 days', status: 'selected', department: 'HR', role: 'HR Manager' },
  { id: '5', fullname: 'Vikram Singh', email: 'vikram@mail.com', education: 'B.Tech ECE', experience: '1 year', skills: 'C++, Embedded Systems', currentCompany: 'ChipDesign', expectedSalary: '6 LPA', noticePeriod: '30 days', status: 'rejected', department: 'Engineering', role: 'Embedded Engineer' },
  { id: '6', fullname: 'Ananya Reddy', email: 'ananya@mail.com', education: 'B.Des', experience: '3 years', skills: 'Figma, UI/UX, Adobe XD', currentCompany: 'DesignStudio', expectedSalary: '14 LPA', noticePeriod: '45 days', status: 'under_review', department: 'Design', role: 'UI/UX Designer' },
];

export const mockJobs = [
  { id: '1', title: 'Frontend Developer', department: 'Engineering', location: 'Bangalore', type: 'Full-time', status: 'open' },
  { id: '2', title: 'ML Engineer', department: 'Data Science', location: 'Hyderabad', type: 'Full-time', status: 'open' },
  { id: '3', title: 'HR Manager', department: 'HR', location: 'Mumbai', type: 'Full-time', status: 'closed' },
  { id: '4', title: 'UI/UX Designer', department: 'Design', location: 'Remote', type: 'Contract', status: 'open' },
];

export const mockSurveyQuestions = [
  { id: '1', question: 'Rate your proficiency in the primary technology for this role.', type: 'multiple_choice', options: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] },
  { id: '2', question: 'Describe a challenging project you worked on recently.', type: 'short_answer' },
  { id: '3', question: 'Are you comfortable working in a remote-first environment?', type: 'yes_no' },
  { id: '4', question: 'How do you handle tight deadlines?', type: 'short_answer' },
  { id: '5', question: 'Have you led a team before?', type: 'yes_no' },
];

export const mockNotifications = [
  { id: '1', message: 'Your application for Frontend Developer has been received.', read: false, date: '2026-03-15' },
  { id: '2', message: 'You have been shortlisted for ML Engineer position.', read: false, date: '2026-03-14' },
  { id: '3', message: 'Interview scheduled for March 20, 2026 at 10:00 AM.', read: true, date: '2026-03-13' },
];

export const mockReports = {
  totalApplicants: 156,
  shortlisted: 42,
  rejected: 38,
  selected: 18,
  onHold: 12,
  underReview: 46,
  avgSurveyScore: 7.4,
  departmentBreakdown: [
    { department: 'Engineering', count: 68 },
    { department: 'Data Science', count: 32 },
    { department: 'Design', count: 24 },
    { department: 'HR', count: 18 },
    { department: 'Marketing', count: 14 },
  ],
  hiringSourceAnalysis: [
    { source: 'LinkedIn', count: 52 },
    { source: 'Referral', count: 38 },
    { source: 'Job Portal', count: 34 },
    { source: 'Company Website', count: 22 },
    { source: 'Campus', count: 10 },
  ],
  monthlyTrend: [
    { month: 'Oct', applicants: 22 },
    { month: 'Nov', applicants: 28 },
    { month: 'Dec', applicants: 18 },
    { month: 'Jan', applicants: 32 },
    { month: 'Feb', applicants: 26 },
    { month: 'Mar', applicants: 30 },
  ],
};

export const mockActivityLog = [
  { id: '1', user: 'Admin', action: 'Created job posting: Frontend Developer', date: '2026-03-15 09:30' },
  { id: '2', user: 'HR Manager', action: 'Updated candidate status: Aarav Sharma → Shortlisted', date: '2026-03-15 10:15' },
  { id: '3', user: 'Interviewer', action: 'Submitted feedback for Priya Patel', date: '2026-03-14 14:00' },
  { id: '4', user: 'Admin', action: 'Added new survey question', date: '2026-03-14 11:30' },
  { id: '5', user: 'Candidate', action: 'Rahul Verma submitted profile', date: '2026-03-13 16:45' },
];

export const statusLabels: Record<string, string> = {
  applied: 'Applied',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  selected: 'Selected',
  rejected: 'Rejected',
  on_hold: 'On Hold',
};

export const statusStyles: Record<string, string> = {
  applied: 'status-applied',
  under_review: 'status-review',
  shortlisted: 'status-shortlisted',
  interview: 'status-interview',
  selected: 'status-selected',
  rejected: 'status-rejected',
  on_hold: 'status-hold',
};
