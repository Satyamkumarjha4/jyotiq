import axios from 'axios';
import { API_BASE_URL } from '../config';

// You can change the baseURL to match your backend API endpoint
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach latest token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('local_token') || '';
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Basic auth failure handling (don’t loop-refresh here; just surface)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      // Optionally, you can redirect to login from a centralized place
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;