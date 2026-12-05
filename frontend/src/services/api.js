import axios from 'axios';

// Relative by default so the app works on localhost/127.0.0.1 and uses Vite proxy in dev.
export const API_URL = import.meta.env.VITE_API_URL || '/api';
export const API_ORIGIN = API_URL.startsWith('http')
  ? API_URL.replace(/\/api\/?$/, '')
  : '';
export const PLACEHOLDER_MEDICINE_IMAGE = '/images/medicine-placeholder.svg';

export function resolveMedicineImage(imageUrl) {
  if (!imageUrl) return PLACEHOLDER_MEDICINE_IMAGE;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  if (imageUrl.startsWith('/uploads/')) return `${API_ORIGIN}${imageUrl}`;
  return imageUrl;
}

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vetshop_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('vetshop_token');
      localStorage.removeItem('vetshop_user');
    }
    return Promise.reject(error);
  }
);

export default api;
