/**
 * Payment Services
 * API calls related to payment processing
 */

import apiClient from './api';

export const paymentService = {
  /**
   * Create checkout session
   * @param {string} inquiryId - Inquiry ID
   * @param {string} originUrl - Origin URL for redirect
   * @returns {Promise<Object>} Checkout session data
   */
  createCheckout: async (inquiryId, originUrl) => {
    const response = await apiClient.post('/payment/checkout', {
      inquiry_id: inquiryId,
      origin_url: originUrl,
    });
    return response.data;
  },

  /**
   * Check payment status
   * @param {string} sessionId - Payment session ID
   * @returns {Promise<Object>} Payment status
   */
  checkStatus: async (sessionId) => {
    const response = await apiClient.get(`/payment/status/${sessionId}`);
    return response.data;
  },
};

export default paymentService;
