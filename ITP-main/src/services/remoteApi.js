const TOKEN_KEY = 'neopat_auth_token';

export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (!token) {
    sessionStorage.removeItem(TOKEN_KEY);
    return;
  }
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(options.headers || {}),
  };

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
    body: isFormData
      ? options.body
      : options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : { success: response.ok, message: await response.text() };

  if (!response.ok || payload.success === false) {
    const err = new Error(payload.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.details = payload.details;
    throw err;
  }

  return payload.data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: payload }),
  getMe: () => request('/api/auth/me'),
  getDemoAccounts: () => request('/api/auth/demo-accounts'),

  // Module 11: Unified Student Profile
  getProfile: () => request('/api/profile'),
  getStudentProfile: (userId) => request(`/api/profile/student/${userId}`),
  updatePersonalProfile: (data) =>
    request('/api/profile/personal', { method: 'PUT', body: data }),
  updateAcademics: (data) =>
    request('/api/profile/academics', { method: 'PUT', body: data }),
  updateAcademicDetails: (data) =>
    request('/api/profile/academic-details', { method: 'PUT', body: data }),
  updateAcademicYear: (academicYear) =>
    request('/api/profile/academic-year', { method: 'PUT', body: { academicYear } }),
  saveSkill: (data) =>
    request('/api/profile/skills', { method: 'POST', body: data }),
  deleteSkill: (idOrName) =>
    request(`/api/profile/skills/${encodeURIComponent(idOrName)}`, { method: 'DELETE' }),
  addProject: (data) =>
    request('/api/profile/projects', { method: 'POST', body: data }),
  updateProject: (id, data) =>
    request(`/api/profile/projects/${id}`, { method: 'PUT', body: data }),
  deleteProject: (id) =>
    request(`/api/profile/projects/${id}`, { method: 'DELETE' }),
  addInternship: (data) =>
    request('/api/profile/internships', { method: 'POST', body: data }),
  updateInternship: (id, data) =>
    request(`/api/profile/internships/${id}`, { method: 'PUT', body: data }),
  deleteInternship: (id) =>
    request(`/api/profile/internships/${id}`, { method: 'DELETE' }),
  addCertification: (formData) =>
    request('/api/profile/certifications', { method: 'POST', body: formData }),
  updateCertification: (id, formData) =>
    request(`/api/profile/certifications/${id}`, { method: 'PUT', body: formData }),
  deleteCertification: (id) =>
    request(`/api/profile/certifications/${id}`, { method: 'DELETE' }),
  addAchievement: (data) =>
    request('/api/profile/achievements', { method: 'POST', body: data }),
  deleteAchievement: (id) =>
    request(`/api/profile/achievements/${id}`, { method: 'DELETE' }),
  addEvent: (data) =>
    request('/api/profile/events', { method: 'POST', body: data }),
  deleteEvent: (id) =>
    request(`/api/profile/events/${id}`, { method: 'DELETE' }),
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append('avatar', file);
    return request('/api/profile/avatar', { method: 'POST', body: fd });
  },
  uploadResume: (file) => {
    const fd = new FormData();
    fd.append('resume', file);
    return request('/api/profile/resume', { method: 'POST', body: fd });
  },
  deleteResume: (id) =>
    request(`/api/profile/resume/${id}`, { method: 'DELETE' }),

  // Module 7: Interview Booking Tracker
  getCompanies: () => request('/api/interviews/companies'),
  createCompany: (data) =>
    request('/api/interviews/companies', { method: 'POST', body: data }),
  getSchedules: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/interviews/schedules${qs ? `?${qs}` : ''}`);
  },
  createSchedule: (data) =>
    request('/api/interviews/schedules', { method: 'POST', body: data }),
  updateSchedule: (id, data) =>
    request(`/api/interviews/schedules/${id}`, { method: 'PUT', body: data }),
  deleteSchedule: (id) =>
    request(`/api/interviews/schedules/${id}`, { method: 'DELETE' }),
  bookInterview: (scheduleId, studentNotes) =>
    request('/api/interviews/bookings', {
      method: 'POST',
      body: { scheduleId, studentNotes },
    }),
  getMyBookings: () => request('/api/interviews/my-bookings'),
  getAllBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/interviews/bookings${qs ? `?${qs}` : ''}`);
  },
  updateBookingStatus: (id, status) =>
    request(`/api/interviews/bookings/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  submitInterviewFeedback: (id, data) =>
    request(`/api/interviews/bookings/${id}/feedback`, {
      method: 'POST',
      body: data,
    }),

  // Module 8: Senior & Alumni Connect
  getAlumni: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/alumni${qs ? `?${qs}` : ''}`);
  },
  getAlumniFilters: () => request('/api/alumni/filters'),
  registerAlumniProfile: (data) =>
    request('/api/alumni/register', { method: 'POST', body: data }),
  getMentorshipRequests: () => request('/api/alumni/mentorship/requests'),
  sendMentorshipRequest: (data) =>
    request('/api/alumni/mentorship/requests', { method: 'POST', body: data }),
  respondMentorshipRequest: (id, status, response) =>
    request(`/api/alumni/mentorship/requests/${id}/respond`, {
      method: 'PATCH',
      body: { status, response },
    }),
  getMentorshipMessages: (id) =>
    request(`/api/alumni/mentorship/requests/${id}/messages`),
  sendMentorshipMessage: (id, message) =>
    request(`/api/alumni/mentorship/requests/${id}/messages`, {
      method: 'POST',
      body: { message },
    }),

  // Module 9: Skill Gap Analyzer
  getJobRoles: (all = false) =>
    request(`/api/skill-gap/roles${all ? '?all=true' : ''}`),
  createJobRole: (data) =>
    request('/api/skill-gap/roles', { method: 'POST', body: data }),
  updateJobRole: (id, data) =>
    request(`/api/skill-gap/roles/${id}`, { method: 'PUT', body: data }),
  deleteJobRole: (id) =>
    request(`/api/skill-gap/roles/${id}`, { method: 'DELETE' }),
  analyzeSkillGap: (data) =>
    request('/api/skill-gap/analyze', { method: 'POST', body: data }),
  getSkillGapHistory: () => request('/api/skill-gap/history'),
  toggleRoadmapStep: (roadmapId, stepId) =>
    request(`/api/skill-gap/roadmaps/${roadmapId}/step`, {
      method: 'PATCH',
      body: { stepId },
    }),

  // Module 10: Smart Notifications & Weekly Digest
  getNotifications: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/notifications${qs ? `?${qs}` : ''}`);
  },
  markNotificationRead: (id) =>
    request(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    request('/api/notifications/read-all', { method: 'PATCH' }),
  deleteNotification: (id) =>
    request(`/api/notifications/${id}`, { method: 'DELETE' }),
  getNotificationPreferences: () => request('/api/notifications/preferences'),
  updateNotificationPreferences: (data) =>
    request('/api/notifications/preferences', { method: 'PUT', body: data }),
  getWeeklyDigests: () => request('/api/notifications/digests'),
  generateWeeklyDigest: () =>
    request('/api/notifications/digests/generate', { method: 'POST' }),
  runInterviewReminders: () =>
    request('/api/notifications/reminders/run', { method: 'POST' }),

  // Drives, Internships, Faculty/Admin Hub
  getDrives: () => request('/api/admin/drives'),
  createDrive: (data) =>
    request('/api/admin/drives', { method: 'POST', body: data }),
  applyToDrive: (driveId, coverNote = '') =>
    request(`/api/admin/drives/${driveId}/apply`, {
      method: 'POST',
      body: { coverNote },
    }),
  applyToInternship: (data) =>
    request('/api/admin/internships/apply', { method: 'POST', body: data }),
  updateApplicationStatus: (id, status) =>
    request(`/api/admin/applications/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  getAdminOverview: () => request('/api/admin/overview'),
  getAdminUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/admin/users${qs ? `?${qs}` : ''}`);
  },
  toggleUserActive: (id) =>
    request(`/api/admin/users/${id}/toggle-active`, { method: 'PATCH' }),
  triggerBackup: () =>
    request('/api/admin/backup', { method: 'POST' }),

  // ITP Feature Access
  getEffectiveFeatures: () => request('/api/features/effective'),

  // ITP Super Admin Master Control
  getSuperAdminOverview: () => request('/api/super-admin/overview'),
  getSuperAdminUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/super-admin/users${qs ? `?${qs}` : ''}`);
  },
  createSuperAdminUser: (data) =>
    request('/api/super-admin/users', { method: 'POST', body: data }),
  updateSuperAdminUser: (id, data) =>
    request(`/api/super-admin/users/${id}`, { method: 'PUT', body: data }),
  deleteSuperAdminUser: (id) =>
    request(`/api/super-admin/users/${id}`, { method: 'DELETE' }),
  getRbacPermissions: () => request('/api/super-admin/permissions'),
  getRbacRoles: () => request('/api/super-admin/roles'),
  createRbacRole: (data) =>
    request('/api/super-admin/roles', { method: 'POST', body: data }),
  updateRbacRole: (id, data) =>
    request(`/api/super-admin/roles/${id}`, { method: 'PUT', body: data }),
  deleteRbacRole: (id) =>
    request(`/api/super-admin/roles/${id}`, { method: 'DELETE' }),
  assignUserRole: (userId, roleId, expiresAt = null) =>
    request(`/api/super-admin/users/${userId}/roles`, {
      method: 'POST',
      body: { roleId, expiresAt },
    }),
  revokeUserRole: (userId, roleId) =>
    request(`/api/super-admin/users/${userId}/roles/${roleId}`, { method: 'DELETE' }),
  getTemporaryPermissions: () => request('/api/super-admin/temporary-permissions'),
  grantTemporaryPermission: (data) =>
    request('/api/super-admin/temporary-permissions', { method: 'POST', body: data }),
  revokeTemporaryPermission: (id) =>
    request(`/api/super-admin/temporary-permissions/${id}`, { method: 'DELETE' }),
  getAuditLogs: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/super-admin/audit-logs${qs ? `?${qs}` : ''}`);
  },
  getPlatformConfig: () => request('/api/super-admin/config'),
  updatePlatformConfig: (data) =>
    request('/api/super-admin/config', { method: 'PUT', body: data }),

  // ITP Console Manager Feature Control Center
  getConsoleOverview: () => request('/api/console/overview'),
  getConsoleFeatures: () => request('/api/console/features'),
  toggleConsoleFeature: (moduleKey, data) =>
    request(`/api/console/features/${moduleKey}/toggle`, { method: 'PATCH', body: data }),
  updateConsoleFeatureAccess: (moduleKey, rules) =>
    request(`/api/console/features/${moduleKey}/access`, { method: 'PUT', body: { rules } }),
  restoreAllConsoleFeatures: () =>
    request('/api/console/features/restore-all', { method: 'POST' }),
  updateMaintenanceMode: (enabled, message) =>
    request('/api/console/maintenance', { method: 'PUT', body: { enabled, message } }),
};
