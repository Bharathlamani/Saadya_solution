/**
 * Product Services
 * API calls related to products
 */

import apiClient from './api';

export const productService = {
  /**
   * Get all products with optional filters
   * @param {Object} filters - Filter parameters (category, featured)
   * @returns {Promise<Array>} Array of products
   */
  getAll: async (filters = {}) => {
    const response = await apiClient.get('/products', { params: filters });
    return response.data;
  },

  /**
   * Get product by ID
   * @param {string} id - Product ID
   * @returns {Promise<Object>} Product data
   */
  getById: async (id) => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
  },

  /**
   * Create new product (admin only)
   * @param {Object} productData - Product data
   * @returns {Promise<Object>} Created product
   */
  create: async (productData) => {
    const response = await apiClient.post('/products', productData);
    return response.data;
  },

  /**
   * Update product (admin only)
   * @param {string} id - Product ID
   * @param {Object} productData - Updated product data
   * @returns {Promise<Object>} Updated product
   */
  update: async (id, productData) => {
    const response = await apiClient.put(`/products/${id}`, productData);
    return response.data;
  },

  /**
   * Delete product (admin only)
   * @param {string} id - Product ID
   * @returns {Promise<Object>} Success message
   */
  delete: async (id) => {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
  },

  /**
   * Get products by category
   * @param {string} category - Category name
   * @returns {Promise<Array>} Array of products in category
   */
  getByCategory: async (category) => {
    return productService.getAll({ category });
  },

  /**
   * Get featured products
   * @returns {Promise<Array>} Array of featured products
   */
  getFeatured: async () => {
    return productService.getAll({ featured: true });
  },
};

export default productService;
