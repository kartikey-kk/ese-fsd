import api from './axios';

// ── Complaint APIs ─────────────────────────────────────────────────────────

export const addComplaint = (data) => api.post('/complaints', data);

export const getAllComplaints = (params) => api.get('/complaints', { params });

export const getComplaintById = (id) => api.get(`/complaints/${id}`);

export const updateComplaintStatus = (id, status) =>
  api.put(`/complaints/${id}`, { status });

export const deleteComplaint = (id) => api.delete(`/complaints/${id}`);

export const searchByLocation = (location) =>
  api.get('/complaints/search', { params: { location } });

// ── Auth APIs ──────────────────────────────────────────────────────────────

export const login = (data) => api.post('/auth/login', data);

export const signup = (data) => api.post('/auth/signup', data);

export const getProfile = () => api.get('/auth/me');

// ── AI APIs ────────────────────────────────────────────────────────────────

export const analyzeComplaint = (data) => api.post('/ai/analyze', data);
