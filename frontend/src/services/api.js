import axios from 'axios';
import { getApiUrl } from '../config/api.js';

const API_BASE_URL = getApiUrl();

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer demo' // Demo token for hackathon
  }
});

// Mock data for offline demo
const mockNamasteData = [
  { code: "NAM001", term: "Vata Dosha Imbalance", icdTM2: "XM4PM5", icdBiomedicine: "M79.9", confidence: 95, synonyms: ["Wind disorder", "Nervous system imbalance"] },
  { code: "NAM002", term: "Pitta Dosha Vitiation", icdTM2: "XM5TG8", icdBiomedicine: "K59.9", confidence: 92, synonyms: ["Heat disorder", "Bile imbalance"] },
  { code: "NAM003", term: "Kapha Dosha Excess", icdTM2: "XM8NK3", icdBiomedicine: "E88.9", confidence: 90, synonyms: ["Phlegm disorder", "Water retention"] },
  { code: "NAM006", term: "Amavata", icdTM2: "XM6QR4", icdBiomedicine: "M06.9", confidence: 91, synonyms: ["Toxic arthritis", "Rheumatoid-like condition"] },
  { code: "NAM007", term: "Madhumeha", icdTM2: "XM3KS9", icdBiomedicine: "E14.9", confidence: 96, synonyms: ["Diabetes mellitus", "Sweet urine disease"] },
  { code: "NAM010", term: "Kasa", icdTM2: "XM4RT8", icdBiomedicine: "R05.X", confidence: 97, synonyms: ["Cough", "Respiratory disorder"] },
];

// API service functions
export const namasteAPI = {
  // Search NAMASTE terms
  searchTerms: async (query, limit = 10) => {
    try {
      const response = await apiClient.get('/namaste/search', {
        params: { q: query, limit }
      });
      return response.data;
    } catch (error) {
      // Fallback to mock data for demo
      const searchTerm = query.toLowerCase();
      const results = mockNamasteData.filter(item => 
        item.term.toLowerCase().includes(searchTerm) ||
        item.synonyms.some(s => s.toLowerCase().includes(searchTerm))
      );
      return { query, totalResults: results.length, results: results.slice(0, limit) };
    }
  },

  // Get NAMASTE code by ID
  getByCode: async (code) => {
    const response = await apiClient.get(`/namaste/code/${code}`);
    return response.data;
  },

  // Translate NAMASTE to ICD
  translateCode: async (code) => {
    const response = await apiClient.get(`/namaste/translate/${code}`);
    return response.data;
  },

  // Get all codes
  getAllCodes: async () => {
    const response = await apiClient.get('/namaste/all');
    return response.data;
  }
};

export const fhirAPI = {
  // Get FHIR CodeSystem
  getCodeSystem: async () => {
    const response = await apiClient.get('/fhir/CodeSystem/namaste');
    return response.data;
  },

  // Get ConceptMap
  getConceptMap: async () => {
    const response = await apiClient.get('/fhir/ConceptMap/namaste-icd');
    return response.data;
  },

  // ValueSet expansion
  expandValueSet: async (filter, count = 50) => {
    const response = await apiClient.get('/fhir/ValueSet/$expand', {
      params: { filter, count }
    });
    return response.data;
  },

  // Translate operation
  translateOperation: async (code, system, target) => {
    const response = await apiClient.post('/fhir/$translate', {
      code, system, target
    });
    return response.data;
  },

  // Upload encounter bundle
  uploadBundle: async (bundle) => {
    const response = await apiClient.post('/fhir/Bundle', bundle);
    return response.data;
  }
};

export const icdAPI = {
  // Lookup ICD code
  lookupCode: async (code) => {
    const response = await apiClient.get(`/icd/lookup/${code}`);
    return response.data;
  },

  // Search ICD codes
  searchCodes: async (query) => {
    const response = await apiClient.get('/icd/search', {
      params: { q: query }
    });
    return response.data;
  },

  // Get TM2 categories
  getTM2Categories: async () => {
    const response = await apiClient.get('/icd/tm2/categories');
    return response.data;
  }
};

export const analyticsAPI = {
  // Get dashboard data
  getDashboard: async () => {
    const response = await apiClient.get('/analytics/dashboard');
    return response.data;
  },

  // Get morbidity data
  getMorbidityData: async () => {
    const response = await apiClient.get('/analytics/morbidity');
    return response.data;
  },

  // Get mapping quality
  getMappingQuality: async () => {
    const response = await apiClient.get('/analytics/mapping-quality');
    return response.data;
  },

  // Track event (with fallback endpoints to avoid ad-blocker blocking)
  trackEvent: async (eventType, data) => {
    const endpoints = ['/analytics/track', '/metrics/track'];
    
    for (const endpoint of endpoints) {
      try {
        const response = await apiClient.post(endpoint, {
          eventType, data
        });
        return response.data;
      } catch (error) {
        // Try next endpoint
        continue;
      }
    }
    
    // All endpoints failed - silently fail (likely ad-blocker)
    console.debug('Analytics tracking unavailable (likely blocked by ad-blocker or extension)');
    return { success: false, message: 'Analytics unavailable', silentFailure: true };
  }
};

// Auth API
export const authAPI = {
  login: async (abhaId, password) => {
    const response = await apiClient.post('/auth/login', {
      abhaId, password
    });
    return response.data;
  },

  getProfile: async () => {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  }
};

export default apiClient;