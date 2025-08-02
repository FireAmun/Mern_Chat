import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  verifyToken: () => api.get('/auth/verify'),
};

// Chat API
export const chatAPI = {
  getChats: () => api.get('/chat'),
  createChat: (chatData) => api.post('/chat', chatData),
  getMessages: (chatId, page = 1, limit = 50) => 
    api.get(`/chat/${chatId}/messages?page=${page}&limit=${limit}`),
  sendMessage: (chatId, messageData) => 
    api.post(`/chat/${chatId}/messages`, messageData),
  uploadFile: (chatId, fileData) => {
    const formData = new FormData();
    formData.append('file', fileData);
    return api.post(`/chat/${chatId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  markAsRead: (chatId, messageId) => 
    api.patch(`/chat/${chatId}/messages/${messageId}/read`),
  deleteChat: (chatId) => api.delete(`/chat/${chatId}`),
};

// User API
export const userAPI = {
  searchUsers: (query) => api.get(`/users/search?query=${query}`),
  getAllUsers: () => api.get('/users'),
  getUserById: (userId) => api.get(`/users/${userId}`),
  updateProfile: (profileData) => api.patch('/users/profile', profileData),
  addContact: (userId) => api.post(`/users/contacts/${userId}`),
  removeContact: (userId) => api.delete(`/users/contacts/${userId}`),
  getContacts: () => api.get('/users/contacts/list'),
};

export default api;
