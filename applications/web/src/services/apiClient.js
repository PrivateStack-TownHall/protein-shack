import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach Bearer token and guest session
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('ps_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Ensure persistent guest session ID
    let guestSession = localStorage.getItem('ps_guest_session');
    if (!guestSession) {
      guestSession = 'guest_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
      localStorage.setItem('ps_guest_session', guestSession);
    }
    config.headers['x-guest-session'] = guestSession;
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Terjadi kesalahan pada koneksi server.';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
