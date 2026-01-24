/**
 * Service Services
 * API calls related to services
 */

import apiClient from './api';

export const serviceService = {
  /**
   * Get all services
   * @returns {Promise<Array>} Array of services
   */
  getAll: async () => {
    const response = await apiClient.get('/services');
    return response.data;
  },

  /**
   * Create new service (admin only)
   * @param {Object} serviceData - Service data
   * @returns {Promise<Object>} Created service
   */
  create: async (serviceData) => {
    const response = await apiClient.post('/services', serviceData);
    return response.data;
  },

  /**
   * Update service (admin only)
   * @param {string} id - Service ID
   * @param {Object} serviceData - Updated service data
   * @returns {Promise<Object>} Updated service
   */
  update: async (id, serviceData) => {
    const response = await apiClient.put(`/services/${id}`, serviceData);
    return response.data;
  },

  /**
   * Delete service (admin only)
   * @param {string} id - Service ID
   * @returns {Promise<Object>} Success message
   */
  delete: async (id) => {
    const response = await apiClient.delete(`/services/${id}`);
    return response.data;
  },
};

export default serviceService;
