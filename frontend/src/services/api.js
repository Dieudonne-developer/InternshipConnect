import axios from 'axios';

// Prefer same-origin /api when no explicit VITE_API_URL is set.
// This lets nginx (or any reverse proxy) route backend requests, avoiding direct port assumptions.
const resolveBaseUrl = () => {
  const envUrl = import.meta?.env?.VITE_API_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/api`;
};

const API_BASE_URL = resolveBaseUrl();

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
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
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      if (status === 401) {
        // Unauthorized - clear token and redirect to login
        localStorage.removeItem('token');
        window.location.href = '/auth/login';
      }
      // Preserve server payload for callers to inspect
      const err = new Error(data.message || `Server error occurred while ${error.config?.url?.split('/').pop() || 'processing request'}`);
      err.status = status;
      err.responseData = data;
      throw err;
    } else if (error.request) {
      // Network error
      throw new Error('Network error. Please check your connection.');
    } else {
      // Other error
      throw new Error(error.message || 'An unexpected error occurred.');
    }
  }
);

export default api;

// Helper for raw requests (e.g., file downloads) bypassing response interceptor data unwrapping
api.getRaw = async (url, config = {}) => {
  const token = localStorage.getItem('token');
  const headers = { ...(config.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await axios.get(API_BASE_URL + url, {
    ...config,
    headers,
    // Ensure we don't set JSON content-type for downloads
  });
  return response;
};

