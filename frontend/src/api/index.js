import axios from 'axios';
import useAuthStore from '../store/authStore';


const api = axios.create({
  baseURL: '',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase();
  const url    = config.url || '';

  const isPublicNewsRead = method === 'get' && url.includes('/api/news');

  if (!isPublicNewsRead) {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});


api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const status = error.response?.status;
    const method  = error.config?.method?.toLowerCase();


    if (status === 401 && method !== 'get') {
      useAuthStore.getState().logout();
      window.location.href = '/';
    }

    return Promise.reject(error);
  }
);


export const loginAsAdmin = (username, password) =>
  api.post('/api/auth/login', { username, password });

export const loginAsGuest = () =>
  api.post('/api/auth/guest');


export const getNewsList = (page = 0, size = 10) =>
  api.get(`/api/news?page=${page}&size=${size}`);

export const getNewsById = (id) =>
  api.get(`/api/news/${id}`);

export const createNews = (formData) =>
  api.post('/api/news', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const updateNews = (id, formData) =>
  api.put(`/api/news/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteNews = (id) =>
  api.delete(`/api/news/${id}`);

export default api;
