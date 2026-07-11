const API_URL = import.meta.env.VITE_APP_API_URL || 'http://localhost:5000/api';

const fetchWithAuth = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.error || 'API Error');
    if (Array.isArray(data.details)) err.details = data.details;
    err.status = response.status;
    throw err;
  }
  return data;
};

export const api = {
  auth: {
    login: (credentials) => fetchWithAuth('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (user) => fetchWithAuth('/auth/register', { method: 'POST', body: JSON.stringify(user) }),
  },
  dashboard: {
    getSummary: () => fetchWithAuth('/dashboard/summary'),
  },
  transactions: {
    getAll: (queryString = '') => fetchWithAuth(`/transactions${queryString}`),
    create: (data) => fetchWithAuth('/transactions', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => fetchWithAuth(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => fetchWithAuth(`/transactions/${id}`, { method: 'DELETE' }),
  }
};