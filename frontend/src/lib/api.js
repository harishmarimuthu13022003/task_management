import axios from 'axios';

const getBaseURL = () => {
  if (typeof window !== 'undefined') {
    const savedAPIUrl = localStorage.getItem('api_base_url');
    if (savedAPIUrl) {
      return savedAPIUrl;
    }
    
    // Automatically use live URL if not running on localhost
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isLocal) {
      return process.env.NEXT_PUBLIC_API_URL_LIVE || 'https://task-management-amwe.onrender.com/api';
    }
  }
  
  // Default to local URL for development
  return process.env.NEXT_PUBLIC_API_URL_LOCAL || 'http://localhost:5000/api';
};

const api = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT Token and dynamic baseURL
api.interceptors.request.use(
  (config) => {
    config.baseURL = getBaseURL();
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;
    
    // Check if the error is due to an expired/invalid token (401)
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Only redirect to login if we aren't already there
        if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/signup')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
