/**
 * Inquiry Services
 * API calls related to inquiries
 */

import apiClient from './api';

export const inquiryService = {
  /**
   * Create new inquiry
   * @param {Object} inquiryData - Inquiry data
   * @returns {Promise<Object>} Created inquiry
   */
  create: async (inquiryData) => {
    const response = await apiClient.post('/inquiries', inquiryData);
    return response.data;
  },

  /**
   * Get all inquiries (admin only)
   * @returns {Promise<Array>} Array of inquiries
   */
  getAll: async () => {
    const response = await apiClient.get('/inquiries');
    return response.data;
  },

  /**
   * Update inquiry status (admin only)
   * @param {string} id - Inquiry ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Success message
   */
  updateStatus: async (id, status) => {
    const response = await apiClient.put(`/inquiries/${id}/status`, {
      status,
    });
    return response.data;
  },
};

export default inquiryService;
