import axios from 'axios';

// Support environment variable for API base URL (for production builds)
// Falls back to /api for development with Vite proxy
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login (only if not already on login page)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_agent');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ─── Auth ────────────────────────────────────────────
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  register: (data) => api.post('/auth/register', data),
  updatePassword: (data) => api.put('/auth/password', data),
};

// ─── Leads ───────────────────────────────────────────
export const leadsApi = {
  getAll: (params) => api.get('/leads', { params }),
  getOne: (id) => api.get(`/leads/${id}`),
  create: (data) => api.post('/leads', data),
  updateStage: (id, stage) => api.patch(`/leads/${id}/stage`, { stage }),
  reassign: (id, agentId) => api.patch(`/leads/${id}/assign`, { agentId }),
  addVisit: (id, data) => api.post(`/leads/${id}/visits`, data),
  updateVisitOutcome: (id, visitId, outcome) => api.patch(`/leads/${id}/visits/${visitId}`, { outcome }),
  updateNote: (id, notes) => api.patch(`/leads/${id}/notes`, { notes }),
  getStats: () => api.get('/leads/stats'),
};

// ─── Agents ──────────────────────────────────────────
export const agentsApi = {
  getAll: () => api.get('/agents'),
  getOne: (id) => api.get(`/agents/${id}`),
  update: (id, data) => api.put(`/agents/${id}`, data),
  getPerformance: () => api.get('/agents/performance'),
};
