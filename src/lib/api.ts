const API_BASE = 'http://localhost:5000/api';

async function request(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Auth
  login: (data: { email: string; password: string }) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: { fullname: string; email: string; password: string; role: string }) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  // Candidates
  submitProfile: (data: any) =>
    request('/candidates/profile', { method: 'POST', body: JSON.stringify(data) }),
  getCandidates: (filters?: Record<string, string>) => {
    const params = new URLSearchParams(filters || {});
    return request(`/candidates?${params}`);
  },
  getCandidate: (id: string) => request(`/candidates/${id}`),
  updateCandidateStatus: (id: string, status: string) =>
    request(`/candidates/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Jobs
  getJobs: () => request('/jobs'),
  createJob: (data: any) =>
    request('/jobs', { method: 'POST', body: JSON.stringify(data) }),
  applyJob: (data: any) =>
    request('/jobs/apply', { method: 'POST', body: JSON.stringify(data) }),

  // Surveys
  getSurveys: () => request('/surveys'),
  createSurvey: (data: any) =>
    request('/surveys', { method: 'POST', body: JSON.stringify(data) }),
  submitSurveyResponse: (data: any) =>
    request('/surveys/respond', { method: 'POST', body: JSON.stringify(data) }),

  // Feedback
  submitFeedback: (data: any) =>
    request('/feedback', { method: 'POST', body: JSON.stringify(data) }),
  getFeedback: (candidateId?: string) => {
    const path = candidateId ? `/feedback?candidate_id=${candidateId}` : '/feedback';
    return request(path);
  },

  // Reports
  getReports: () => request('/reports'),

  // Admin
  getUsers: () => request('/admin/users'),
  updateUserRole: (id: string, role: string) =>
    request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  deleteUser: (id: string) =>
    request(`/admin/users/${id}`, { method: 'DELETE' }),
  getActivityLog: () => request('/admin/activity'),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id: string) =>
    request(`/notifications/${id}/read`, { method: 'PATCH' }),
};
