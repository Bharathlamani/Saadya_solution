/**
 * Application Constants
 * Centralized configuration values and constants
 */

// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

// Routes
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:id',
  SERVICES: '/services',
  CONTACT: '/contact',
  PAYMENT_SUCCESS: '/payment-success',
  ADMIN_LOGIN: '/admin',
  ADMIN_DASHBOARD: '/admin/dashboard',
};

// Product Categories
export const PRODUCT_CATEGORIES = [
  'Casement',
  'Sliding',
  'Tilt & Turn',
  'Bay',
  'Sash',
];

// Inquiry Status
export const INQUIRY_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  QUOTED: 'quoted',
  NEGOTIATING: 'negotiating',
  CLOSED_WON: 'closed_won',
  CLOSED_LOST: 'closed_lost',
};

// Payment Status
export const PAYMENT_STATUS = {
  NOT_PAID: 'not_paid',
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
};

// Window Types
export const WINDOW_TYPES = {
  CASEMENT: {
    name: 'Casement Windows',
    description: 'Perfect for ventilation with multi-point locking',
    priceRange: '£450-£850',
  },
  SLIDING: {
    name: 'Sliding Windows',
    description: 'Modern and space-saving with large glass panels',
    priceRange: '£600-£1,200',
  },
  TILT_TURN: {
    name: 'Tilt & Turn Windows',
    description: 'Versatile - tilt for ventilation or open fully for cleaning',
    priceRange: '£550-£950',
  },
  BAY: {
    name: 'Bay Windows',
    description: 'Add character and space to any room',
    priceRange: '£1,200-£2,500',
  },
  SASH: {
    name: 'Sash Windows',
    description: 'Traditional Victorian/Georgian style with modern UPVC',
    priceRange: '£700-£1,400',
  },
};

// Common Features
export const WINDOW_FEATURES = [
  'Energy efficient (A+ rated)',
  'Low maintenance',
  'Secure multi-point locking',
  '10-year guarantee',
  'Custom colors available',
  'Sound insulation',
  'Weather resistant',
];

// Form Validation Rules
export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^(\+44|0)[0-9]{10,11}$/,
  PASSWORD: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
};

// Error Messages
export const ERROR_MESSAGES = {
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PHONE: 'Please enter a valid UK phone number',
  INVALID_PASSWORD: 'Password must be at least 8 characters with letters, numbers, and symbols',
  REQUIRED_FIELD: 'This field is required',
  SERVER_ERROR: 'An error occurred. Please try again later.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  INQUIRY_CREATED: 'Your inquiry has been submitted successfully',
  ADMIN_LOGIN: 'Login successful',
  PRODUCT_CREATED: 'Product created successfully',
  PRODUCT_UPDATED: 'Product updated successfully',
  PRODUCT_DELETED: 'Product deleted successfully',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
};

// Chat Configuration
export const CHAT_CONFIG = {
  SESSION_STORAGE_KEY: 'chatSessionId',
  MESSAGE_LIMIT: 100,
  AUTO_CLOSE_DELAY: 30000, // 30 seconds
};

// Theme Configuration
export const THEME = {
  PRIMARY_COLOR: '#0f172a',
  SECONDARY_COLOR: '#f97316',
  BORDER_RADIUS: '0.5rem',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  CHAT_SESSION: 'chatSessionId',
  PREFERENCES: 'userPreferences',
};

// Timeouts (in milliseconds)
export const TIMEOUTS = {
  SHORT: 1000,
  MEDIUM: 3000,
  LONG: 5000,
};
