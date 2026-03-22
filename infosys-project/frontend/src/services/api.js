import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

// Upload API
export const uploadAPI = {
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getResumes: () => api.get('/upload'),
  getResume: (id) => api.get(`/upload/${id}`),
  deleteResume: (id) => api.delete(`/upload/${id}`),
};

// Analysis API
export const analysisAPI = {
  analyze: (resumeId) => api.post(`/analysis/${resumeId}`),
  getAnalysis: (resumeId) => api.get(`/analysis/${resumeId}`),
};

// Jobs API
export const jobsAPI = {
  scrapeJobs: (query, location) => api.post('/jobs/scrape', { query, location }),
  getJobs: (params) => api.get('/jobs', { params }),
};

// Recommendations API
export const recommendationsAPI = {
  getRecommendations: (resumeId) => api.get(`/recommendations/${resumeId}`),
};

// Chatbot API
export const chatbotAPI = {
  sendMessage: (message, resumeId) => api.post('/chatbot', { message, resumeId }),
};

export default api;
