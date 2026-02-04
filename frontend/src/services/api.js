import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/auth/login', credentials),
};

export const userAPI = {
  getProfile: (uid) => api.get(`/api/users/${uid}`),
  updateProfile: (uid, data) => api.put(`/api/users/${uid}`, data),
};

export const messageAPI = {
  sendMessage: (messageData) => api.post('/api/messages', messageData),
  getMessages: (userId, otherUserId, limit = 20, offset = 0) =>
    api.get(`/api/messages/${userId}/${otherUserId}`, { params: { limit, offset } }),
};

export const permissionAPI = {
  requestScreenshot: (permissionData) =>
    api.post('/api/permissions/screenshot', permissionData),
  logScreenshot: (eventData) => api.post('/api/events/screenshot', eventData),
};

export const feedAPI = {
  createPost: (postData) => api.post('/api/feed/posts', postData),
  getFeed: (userId) => api.get(`/api/feed/${userId}`),
};

export const safetyAPI = {
  toggleSafetyShield: (userId, data) =>
    api.post(`/api/safety-shield/${userId}`, data),
  linkParent: (parentData) => api.post('/api/parents/link', parentData),
  getParentDashboard: (parentEmail) =>
    api.get(`/api/parents/dashboard/${parentEmail}`),
};

export default api;
