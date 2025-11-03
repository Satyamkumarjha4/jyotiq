import axios from 'axios';

// You can change the baseURL to match your backend API endpoint
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('local_token') || ''}`
  }
});

// Optional: Add interceptors for auth or error handling
// api.interceptors.request.use(config => { ... });
// api.interceptors.response.use(response => response, error => { ... });

export default api;