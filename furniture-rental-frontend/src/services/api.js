import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Furniture API
export const furnitureAPI = {
  getAll: () => api.get('/furniture'),
  getById: (id) => api.get(`/furniture/${id}`),
  create: (data) => api.post('/furniture', data),
  update: (id, data) => api.put(`/furniture/${id}`, data),
  delete: (id) => api.delete(`/furniture/${id}`),
};

// Customer API
export const customerAPI = {
  getAll: () => api.get('/customers'),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

// Rental API
export const rentalAPI = {
  getAll: () => api.get('/rentals'),
  getActive: () => api.get('/rentals/active'),
  getOverdue: () => api.get('/rentals/overdue'),
  create: (data) => api.post('/rentals', data),
  returnFurniture: (id) => api.put(`/rentals/${id}/return`),
  schedulePickup: (id, data) => api.put(`/rentals/${id}/schedule-pickup`, data),
  cancel: (id) => api.delete(`/rentals/${id}`),
};

export default api;