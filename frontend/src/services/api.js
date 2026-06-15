import axios from 'axios';

// ─── Axios instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token automatically on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authService = {
  login:    (credentials) => api.post('/auth/login', credentials),
  register: (userData)    => api.post('/auth/register', userData),
};

// ─── Jobs ─────────────────────────────────────────────────────────────────────
export const jobService = {
  // GET /jobs?page=0&size=10
  getAllJobs: (page = 0, size = 10) =>
    api.get('/jobs', { params: { page, size } }),

  // GET /jobs/{id}
  getJobById: (id) => api.get(`/jobs/${id}`),

  // GET /jobs/search?keyword=java&location=pune&page=0&size=10
  searchJobs: (keyword, location = '', page = 0, size = 10) =>
    api.get('/jobs/search', { params: { keyword, location, page, size } }),

  // GET /jobs/recommend?keyword=java  (simple keyword-based)
  recommendByKeyword: (keyword) =>
    api.get('/jobs/recommend', { params: { keyword } }),

  // GET /jobs/recommendations  (AI resume-based, requires auth)
  getRecommendations: () => api.get('/jobs/recommendations'),

  // GET /jobs/recommendations/by-skills?skills=Java,Docker
  getRecommendationsBySkills: (skills) =>
    api.get('/jobs/recommendations/by-skills', { params: { skills } }),

  // GET /jobs/company/{companyId}
  getJobsByCompany: (companyId) => api.get(`/jobs/company/${companyId}`),

  // POST /jobs  (EMPLOYER / ADMIN)
  createJob: (job)      => api.post('/jobs', job),

  // PUT /jobs/{id}  (EMPLOYER / ADMIN)
  updateJob: (id, job)  => api.put(`/jobs/${id}`, job),

  // DELETE /jobs/{id}  (EMPLOYER / ADMIN)
  deleteJob: (id)       => api.delete(`/jobs/${id}`),
};

// ─── Saved Jobs ───────────────────────────────────────────────────────────────
export const savedJobService = {
  // POST /saved-jobs/{jobId}
  saveJob: (data) => api.post(`/saved-jobs/${data.job.id}`),

  // DELETE /saved-jobs/job/{jobId}
  unsaveJob: (userId, jobId) => api.delete(`/saved-jobs/job/${jobId}`),

  // GET /saved-jobs/my  (token identifies the user)
  getSavedJobs: (userId) => api.get('/saved-jobs/my'),

  // GET /saved-jobs/check/{jobId}
  isSaved: (jobId) => api.get(`/saved-jobs/check/${jobId}`),
};

// ─── Applications ─────────────────────────────────────────────────────────────
export const applicationService = {
  // POST /applications/apply/{jobId}  (multipart)
  applyToJob: (jobId, formData) =>
    api.post(`/applications/apply/${jobId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // GET /applications/my
  getMyApplications: () => api.get('/applications/my'),

  // Alias used by older components
  getAllApplications: () => api.get('/applications/my'),

  // GET /applications/job/{jobId}  (EMPLOYER / ADMIN)
  getApplicationsByJob: (jobId) => api.get(`/applications/job/${jobId}`),

  // GET /applications/{id}
  getById: (id) => api.get(`/applications/${id}`),

  // PUT /applications/status/{id}
  updateStatus: (id, status, feedback = '') =>
    api.put(`/applications/status/${id}`, { status, feedback }),

  // PUT /applications/schedule-interview/{id}
  scheduleInterview: (id, date, time) =>
    api.put(`/applications/schedule-interview/${id}`, { date, time }),

  // GET /applications/resume/{id}  — download PDF
  downloadResumeUrl: (applicationId) =>
    `http://localhost:8080/api/applications/resume/${applicationId}`,
};

// ─── Companies ────────────────────────────────────────────────────────────────
export const companyService = {
  getAllCompanies:  ()           => api.get('/companies'),
  getCompanyById:  (id)         => api.get(`/companies/${id}`),
  getCompanyJobs:  (id)         => api.get(`/companies/${id}/jobs`),
  searchCompanies: (name)       => api.get('/companies/search', { params: { name } }),
  createCompany:   (company)    => api.post('/companies', company),
  updateCompany:   (id, company) => api.put(`/companies/${id}`, company),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminService = {
  getDashboard:       () => api.get('/admin/dashboard'),
  getAllUsers:         () => api.get('/admin/users'),
  getAllJobs:          () => api.get('/admin/jobs'),
  getAllApplications:  () => api.get('/admin/applications'),
  deleteJob:          (id) => api.delete(`/admin/jobs/${id}`),
};

// ─── Profile ──────────────────────────────────────────────────────────────────
export const profileService = {
  // GET /profile — returns { profile, projects }
  getProfile:    ()     => api.get('/profile'),
  // PUT /profile — returns { profile, projects }
  updateProfile: (data) => api.put('/profile', data),
  // POST /profile/upload-photo — multipart
  uploadProfilePhoto: (formData) =>
    api.post('/profile/upload-photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// ─── Projects ─────────────────────────────────────────────────────────────────
export const projectService = {
  getProjects:   ()        => api.get('/projects'),
  addProject:    (data)    => api.post('/projects', data),
  deleteProject: (id)      => api.delete(`/projects/${id}`),
};

// ─── Resume ───────────────────────────────────────────────────────────────────
export const resumeService = {
  // POST /resume/upload  (multipart PDF)
  upload: (formData) =>
    api.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // GET /resume/skills  — extracted skills from stored resume
  getSkills: () => api.get('/resume/skills'),

  // Fetch resume as a Blob — JWT sent in Authorization header (no query param needed)
  // Returns a Blob that can be turned into an object URL for iframe rendering
  fetchResumeBlob: async () => {
    const response = await api.get('/resume/file', { responseType: 'blob' });
    return response.data; // Blob
  },

  // URL for direct iframe src fallback (query param token)
  getResumeFileUrl: () => {
    const token = localStorage.getItem('token');
    return `http://localhost:8080/api/resume/file?token=${token}`;
  },
};

// ─── Reviews ──────────────────────────────────────────────────────────────────
export const reviewService = {
  getCompanyReviews: (companyId) => api.get(`/reviews/company/${companyId}`),
  createReview:      (review)    => api.post('/reviews', review),
  getUserReviews:    (userId)    => api.get(`/reviews/user/${userId}`),
};

export default api;
