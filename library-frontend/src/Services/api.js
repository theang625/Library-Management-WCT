import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accpet: 'application/json',
  },
});

export const categoriesApi = {
  list: () => api.get('categories'),
  create: (data) => api.post('categories', data),
};

export const usersApi = {
  list: () => api.get('users'),
  create: (date) => api.post('users', data),
  update: (id, data) => api.put(`users/${id}`, data),
  remove: (id) => api.delete(`users/${id}`, data),
};

export const booksApi = {
  list: () => get('books'),
  create: (data) => api.post('books', data),
  update: (id, data) => api.put(`books/${id}`, data),
  remove: (id) => api.delete(`books/${id}`, data),
};

export const borrowingsApi = {
  list: () => api.get('/borrowings'),
  create: (data) => api.post('/borrowings', data),
  update: (id, data) => api.put(`/borrowings/${id}`, data),
  remove: (id) => api.delete(`/borrowings/${id}`),
};

export default api;
