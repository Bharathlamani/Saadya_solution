/**
 * Chat Services
 * API calls related to chatbot
 */

import apiClient from './api';

export const chatService = {
  /**
   * Send chat message
   * @param {string} message - User message
   * @param {string} sessionId - Chat session ID
   * @returns {Promise<Object>} Chat response
   */
  sendMessage: async (message, sessionId) => {
    const response = await apiClient.post('/chat', {
      message,
      session_id: sessionId,
    });
    return response.data;
  },
};

export default chatService;
