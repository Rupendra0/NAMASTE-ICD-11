const axios = require('axios');
const winston = require('winston');

class WHOICDService {
  constructor() {
    this.baseUrl = 'https://id.who.int';
    this.tokenUrl = 'https://icdaccessmanagement.who.int';
    this.clientId = process.env.ICD_CLIENT_ID || 'demo_client';
    this.clientSecret = process.env.ICD_CLIENT_SECRET || 'demo_secret';
    this.accessToken = null;
    this.tokenExpiry = null;
    
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [
        new winston.transports.Console()
      ]
    });
  }

  async getAccessToken() {
    try {
      if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
        return this.accessToken;
      }

      const response = await axios.post(`${this.tokenUrl}/connect/token`, 
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
          scope: 'icdapi_access'
        }), {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000; // 1 minute buffer
      
      this.logger.info('WHO ICD-11 access token obtained successfully');
      return this.accessToken;
    } catch (error) {
      this.logger.error('Failed to get WHO ICD-11 access token:', error.message);
      
      // Return mock token for development
      this.accessToken = 'mock_token_for_development';
      this.tokenExpiry = Date.now() + 3600000; // 1 hour
      return this.accessToken;
    }
  }

  async searchICD11(query, useEntitySearch = true) {
    try {
      const token = await this.getAccessToken();
      
      if (token === 'mock_token_for_development') {
        return this.getMockICDResults(query);
      }

      const searchUrl = useEntitySearch 
        ? `${this.baseUrl}/icd/entity/search`
        : `${this.baseUrl}/icd/release/11/2023-01/mms/search`;

      const response = await axios.get(searchUrl, {
        params: {
          q: query,
          subtreeFilterUsesFoundationDescendants: false,
          includeKeywordResult: true,
          useFlexisearch: true,
          flatResults: true,
          highlightingEnabled: false
        },
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'API-Version': 'v2',
          'Accept-Language': 'en'
        }
      });

      return this.processICDResults(response.data, query);
    } catch (error) {
      this.logger.error('WHO ICD-11 search failed:', error.message);
      return this.getMockICDResults(query);
    }
  }

  async getICDEntity(entityId) {
    try {
      const token = await this.getAccessToken();
      
      if (token === 'mock_token_for_development') {
        return this.getMockEntityDetails(entityId);
      }

      const response = await axios.get(`${this.baseUrl}/icd/entity/${entityId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'API-Version': 'v2',
          'Accept-Language': 'en'
        }
      });

      return response.data;
    } catch (error) {
      this.logger.error('Failed to get ICD entity:', error.message);
      return this.getMockEntityDetails(entityId);
    }
  }

  processICDResults(data, originalQuery) {
    const results = [];
    
    if (data.destinationEntities) {
      data.destinationEntities.forEach(entity => {
        results.push({
          id: entity.id,
          title: entity.title?.['@value'] || entity.title,
          definition: entity.definition?.['@value'] || entity.definition,
          code: this.extractCodeFromUri(entity.id),
          uri: entity.id,
          matchScore: this.calculateMatchScore(originalQuery, entity.title?.['@value'] || entity.title),
          source: 'WHO ICD-11 Foundation',
          category: this.categorizeEntity(entity)
        });
      });
    }

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  getMockICDResults(query) {
    const mockResults = [
      {
        id: 'http://id.who.int/icd/entity/1234567890',
        title: `Traditional Medicine condition related to "${query}"`,
        definition: `A traditional medicine condition characterized by symptoms and treatments related to ${query}. This represents the ICD-11 TM2 classification.`,
        code: 'TM2X.1',
        uri: 'http://id.who.int/icd/entity/1234567890',
        matchScore: 0.85,
        source: 'WHO ICD-11 TM2 (Mock)',
        category: 'Traditional Medicine'
      },
      {
        id: 'http://id.who.int/icd/entity/0987654321',
        title: `Biomedicine equivalent for "${query}"`,
        definition: `Biomedical interpretation and classification of conditions related to ${query} according to modern medical understanding.`,
        code: 'BM3Y.2',
        uri: 'http://id.who.int/icd/entity/0987654321',
        matchScore: 0.72,
        source: 'WHO ICD-11 Biomedicine (Mock)',
        category: 'Biomedicine'
      }
    ];

    return mockResults;
  }

  getMockEntityDetails(entityId) {
    return {
      id: entityId,
      title: 'Mock ICD-11 Entity',
      definition: 'This is a mock entity for development purposes',
      code: 'MOCK.1',
      parent: [],
      child: [],
      postcoordinationAvailability: {},
      codingNote: 'Development mock data',
      blockId: 'mock-block'
    };
  }

  extractCodeFromUri(uri) {
    const parts = uri.split('/');
    const entityId = parts[parts.length - 1];
    return `ICD11-${entityId.substring(0, 8)}`;
  }

  calculateMatchScore(query, title) {
    if (!title) return 0;
    
    const queryLower = query.toLowerCase();
    const titleLower = title.toLowerCase();
    
    if (titleLower.includes(queryLower)) {
      return 0.9;
    }
    
    const queryWords = queryLower.split(' ');
    const titleWords = titleLower.split(' ');
    const matchingWords = queryWords.filter(word => titleWords.some(titleWord => titleWord.includes(word)));
    
    return matchingWords.length / queryWords.length * 0.7;
  }

  categorizeEntity(entity) {
    const title = entity.title?.['@value'] || entity.title || '';
    
    if (title.toLowerCase().includes('traditional')) return 'Traditional Medicine';
    if (title.toLowerCase().includes('medicine')) return 'Medicine';
    if (title.toLowerCase().includes('disease')) return 'Disease';
    if (title.toLowerCase().includes('symptom')) return 'Symptom';
    
    return 'General';
  }

  async getTraditionalMedicineChapter() {
    try {
      const token = await this.getAccessToken();
      
      if (token === 'mock_token_for_development') {
        return this.getMockTM2Chapter();
      }

      // ICD-11 Traditional Medicine Chapter 2 (TM2) URL
      const tm2Url = `${this.baseUrl}/icd/release/11/2023-01/mms/XM`;
      
      const response = await axios.get(tm2Url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'API-Version': 'v2'
        }
      });

      return response.data;
    } catch (error) {
      this.logger.error('Failed to get TM2 chapter:', error.message);
      return this.getMockTM2Chapter();
    }
  }

  getMockTM2Chapter() {
    return {
      id: 'http://id.who.int/icd/release/11/2023-01/mms/XM',
      title: 'Traditional Medicine Module 2 (TM2)',
      definition: 'Traditional Medicine conditions and treatments',
      child: [
        'http://id.who.int/icd/release/11/2023-01/mms/XM01',
        'http://id.who.int/icd/release/11/2023-01/mms/XM02'
      ]
    };
  }
}

module.exports = WHOICDService;