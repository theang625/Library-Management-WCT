import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export const categoriesApi = {
  list: () => api.get('categories'),
  create: (data) => api.post('categories', data),
  update: (id, data) => api.put(`categories/${id}`, data),
  remove: (id) => api.delete(`categories/${id}`),
};

export const usersApi = {
  list: () => api.get('users'),
  create: (data) => api.post('users', data),
  update: (id, data) => api.put(`users/${id}`, data),
  remove: (id) => api.delete(`users/${id}`),
};

export const booksApi = {
  list: () => api.get('books'),
  get: (id) => api.get(`books/${id}`),
  create: (data) => api.post('books', data),
  update: (id, data) => api.put(`books/${id}`, data),
  remove: (id) => api.delete(`books/${id}`),
};

export const borrowingsApi = {
  list: () => api.get('borrowings'),
  create: (data) => api.post('borrowings', data),
  update: (id, data) => api.put(`borrowings/${id}`, data),
  remove: (id) => api.delete(`borrowings/${id}`),
};

export default usersApi;
