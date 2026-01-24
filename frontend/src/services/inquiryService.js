/**
 * Auth Services
 * API calls related to authentication
 */

import apiClient from './api';

export const authService = {
  /**
   * Register new admin user
   * @param {Object} adminData - Admin registration data
   * @returns {Promise<Object>} Registration response with token
   */
  register: async (adminData) => {
    const response = await apiClient.post('/admin/register', adminData);
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
    }
    return response.data;
  },

  /**
   * Login admin user
   * @param {Object} loginData - Login credentials
   * @returns {Promise<Object>} Login response with token
   */
  login: async (loginData) => {
    const response = await apiClient.post('/admin/login', loginData);
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
    }
    return response.data;
  },

  /**
   * Logout admin user
   */
  logout: () => {
    localStorage.removeItem('authToken');
  },

  /**
   * Get stored authentication token
   * @returns {string|null} Auth token or null
   */
  getToken: () => {
    return localStorage.getItem('authToken');
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} True if authenticated
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },
};

export default authService;
