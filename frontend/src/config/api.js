// API Configuration Utility
// Handles environment-based API URL configuration

const getApiBaseUrl = () => {
  // In development, use environment variable or fallback to localhost
  if (import.meta.env.DEV) {
    return import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
  }
  
  // In production, use environment variable or derive from current domain
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // Fallback: try to derive from current location
  const currentHost = window.location.hostname;
  
  // If deployed on Render.com, assume backend is same domain with different port or path
  if (currentHost.includes('onrender.com')) {
    // For Render.com, typically backend and frontend have different URLs
    // You'll need to update this with your actual backend URL
    return 'https://namaste-icd-11-backend.onrender.com';
  }
  
  // Default fallback
  return 'http://localhost:3001';
};

// Get the complete API base URL with /api path
export const getApiUrl = (endpoint = '') => {
  const baseUrl = getApiBaseUrl();
  const apiPath = baseUrl.includes('/api') ? '' : '/api';
  return `${baseUrl}${apiPath}${endpoint}`;
};

// Get base URL for health checks and non-API endpoints
export const getBaseUrl = () => {
  return getApiBaseUrl();
};

// Configuration object
export const config = {
  apiBaseUrl: getApiBaseUrl(),
  apiUrl: getApiUrl(),
  isProduction: import.meta.env.PROD,
  isDevelopment: import.meta.env.DEV,
};

export default config;