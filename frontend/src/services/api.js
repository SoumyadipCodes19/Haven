import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Request interceptor for API calls
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for API calls
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const login = (email, password) => api.post('/auth/login', { email, password });
export const register = (name, email, password, flatNumber) => api.post('/auth/register', { name, email, password, flatNumber });
export const getMe = () => api.get('/auth/me');

// Complaint Services
export const getComplaints = (filters = {}) => api.get('/complaints', { params: filters });
export const getComplaint = (id) => api.get(`/complaints/${id}`);
export const createComplaint = (formData) => api.post('/complaints', formData, {
  headers: {
    'Content-Type': 'multipart/form-data'
  }
});
export const updateComplaint = (id, data) => api.patch(`/complaints/${id}`, data);

// Notice Services
export const getNotices = () => api.get('/notices');
export const createNotice = (data) => api.post('/notices', data);

// Dashboard Services
export const getDashboard = () => api.get('/dashboard');

// Settings Services
export const getSettings = () => api.get('/settings');
export const updateSettings = (key, value) => api.patch('/settings', { key, value });

export default api;
