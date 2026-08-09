// src/services/api.js
import axios from 'axios';
import toast from 'react-hot-toast';

// Fall back directly to the live deployment URL if the environment config fails to resolve
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://virasat-backend.vercel.app';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject the JWT token into protected routes automatically
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('virasat_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle API response errors and show styled toast notifications
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error.response?.data?.message || error.response?.data?.error;
    const status = error.response?.status;

    if (status === 401) {
      const requestUrl = error.config?.url || '';
      const currentPath = window.location.pathname;
      const isAuthEndpoint =
        requestUrl.includes('/login') ||
        requestUrl.includes('/auth') ||
        requestUrl.includes('/verify') ||
        requestUrl.includes('/emergency');
      const isAuthPage = currentPath === '/login' || currentPath.startsWith('/emergency');

      if (!isAuthEndpoint && !isAuthPage) {
        toast.error('Session expired. Please log in again.', {
          style: {
            border: '1px solid #0a6c5f',
            padding: '12px 16px',
            color: '#1f2937',
          },
          iconTheme: {
            primary: '#0a6c5f',
            secondary: '#ffffff',
          },
        });
      }

      return Promise.reject(error);
    }

    let message = serverMessage;

    if (!message) {
      switch (status) {
        case 403:
          message = "You do not have permission to perform this action.";
          break;
        case 404:
          message = "Requested resource not found.";
          break;
        case 405:
          message = "Service endpoint configuration error (405). Please contact support.";
          break;
        case 500:
          message = "Server issue encountered. Please try again later.";
          break;
        default:
          message = "Unable to reach server. Please check your connection.";
          break;
      }
    }

    toast.error(message, {
      style: {
        border: '1px solid #0a6c5f',
        padding: '12px 16px',
        color: '#1f2937',
      },
      iconTheme: {
        primary: '#0a6c5f',
        secondary: '#ffffff',
      },
    });

    return Promise.reject(error);
  }
);

export const api = {
  // 1. Users Authentication
  auth: {
    register: (userData) => apiClient.post('/users/register', userData),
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
    update: (id, customerData) => apiClient.put(`/customers/${id}`, customerData),
    delete: (id) => apiClient.delete(`/customers/${id}`),
  },

  // 4. Order Pipeline Management
  orders: {
    getAll: () => apiClient.get('/orders/'),
    create: (orderData) => apiClient.post('/orders/', orderData),
    update: (id, orderData) => apiClient.put(`/orders/${id}`, orderData),
    delete: (id) => apiClient.delete(`/orders/${id}`),
  },

  // 5. Inventory Management
  inventory: {
    getAll: () => apiClient.get('/inventory/'),
    add: (itemData) => apiClient.post('/inventory/', itemData),
    create: (itemData) => apiClient.post('/inventory/', itemData), // Alias for consistency
    update: (id, itemData) => apiClient.put(`/inventory/${id}`, itemData),
    delete: (id) => apiClient.delete(`/inventory/${id}`),
  },

  // 6. AI Knowledge Memory & Intelligence (Gemini 2.5 Flash)
  memory: {
    // Fixed: The backend explicitly expects "raw_text", not "context"
    process: (text) => apiClient.post('/memory', { raw_text: text }),
    getStats: () => apiClient.get('/memory/stats'),
    getFeed: () => apiClient.get('/memory')
  },

  // 7. Nominee Management
  nominee: {
    get: () => apiClient.get('/nominee/'),
    save: (nomineeData) => apiClient.post('/nominee/', nomineeData),
    update: (id, nomineeData) => apiClient.put(`/nominee/${id}`, nomineeData),
    delete: (id) => apiClient.delete(`/nominee/${id}`),
    triggerEmergency: () => apiClient.post('/nominee/trigger-emergency'),
    // --- VAULT PROTOCOL & DIRECTIVES CONFIGURATION ---
    getVaultConfig: () => apiClient.get('/nominee/vault-config'),
    saveVaultConfig: (configData) => apiClient.post('/nominee/vault-config', configData),
  },

  // 8. Emergency System State
  emergency: {
    activate: (payload) => apiClient.post('/emergency/', payload),
    verify: (payload) => apiClient.post('/emergency/verify', payload), // Unauthenticated verification endpoint
  },
};