// src/services/api.js
import axios from 'axios';

// Fall back directly to the live deployment URL if the environment config fails to resolve
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://virasat-backend.vercel.app';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject the JWT token into protected routes automatically
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('virasat_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const api = {
  // 1. Users Authentication
  auth: {
    register: (userData) => apiClient.post('/users/register', userData),
    // Accepting explicit config headers here to easily transition between JSON and URL Form data formats
    login: (credentials, config = {}) => apiClient.post('/users/login', credentials, config),
  },

  // 2. System Dashboard Data
  dashboard: {
    getData: () => apiClient.get('/dashboard/'),
    getHealth: () => apiClient.get('/analytics/health'),
  },

  // 3. Customer Profiles
  customers: {
    getAll: () => apiClient.get('/customers/'),
    create: (customerData) => apiClient.post('/customers/', customerData),
  },

  // 4. Order Pipeline Management
  orders: {
    getAll: () => apiClient.get('/orders/'),
    create: (orderData) => apiClient.post('/orders/', orderData),
  },

  // 5. Inventory Management
  inventory: {
    getAll: () => apiClient.get('/inventory/'),
    add: (itemData) => apiClient.post('/inventory/', itemData),
  },

  // 6. AI Knowledge Memory & Intelligence
  ai: {
    commitMemory: (payload) => apiClient.post('/memory/', payload),
    getSummary: () => apiClient.get('/summary'),
  },

  // 7. Nominee Management
  nominee: {
    get: () => apiClient.get('/nominee/'),
    save: (nomineeData) => apiClient.post('/nominee/', nomineeData),
  },

  // 8. Emergency System State
  emergency: {
    activate: (payload) => apiClient.post('/emergency/', payload),
  },
};