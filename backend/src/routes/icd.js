const express = require('express');
const router = express.Router();

// Mock ICD-11 data for demo
const mockICD11Data = {
  'XM4PM5': { code: 'XM4PM5', title: 'Disorders of nervous system function', category: 'TM2' },
  'XM5TG8': { code: 'XM5TG8', title: 'Disorders of digestive function', category: 'TM2' },
  'XM8NK3': { code: 'XM8NK3', title: 'Disorders of metabolic function', category: 'TM2' },
  'M79.9': { code: 'M79.9', title: 'Soft tissue disorder, unspecified', category: 'Biomedicine' },
  'K59.9': { code: 'K59.9', title: 'Functional intestinal disorder, unspecified', category: 'Biomedicine' },
  'E88.9': { code: 'E88.9', title: 'Metabolic disorder, unspecified', category: 'Biomedicine' }
};

// GET /api/icd/lookup/:code
router.get('/lookup/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const icdCode = mockICD11Data[code];
    
    if (!icdCode) {
      return res.status(404).json({
        error: 'ICD code not found',
        code: code
      });
    }
    
    res.json({
      code: icdCode.code,
      title: icdCode.title,
      category: icdCode.category,
      system: icdCode.category === 'TM2' ? 'ICD-11-TM2' : 'ICD-11-Biomedicine',
      source: 'WHO ICD-11 API (Mock)',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    res.status(500).json({
      error: 'ICD lookup failed',
      details: error.message
    });
  }
});

// GET /api/icd/search?q=term
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({
        error: 'Search query parameter "q" is required'
      });
    }
    
    // Mock search in ICD codes
    const searchTerm = q.toLowerCase();
    const results = Object.values(mockICD11Data).filter(item =>
      item.title.toLowerCase().includes(searchTerm) ||
      item.code.toLowerCase().includes(searchTerm)
    );
    
    res.json({
      query: q,
      totalResults: results.length,
      results: results.map(item => ({
        ...item,
        system: item.category === 'TM2' ? 'ICD-11-TM2' : 'ICD-11-Biomedicine'
      }))
    });
    
  } catch (error) {
    res.status(500).json({
      error: 'ICD search failed',
      details: error.message
    });
  }
});

// GET /api/icd/tm2/categories
router.get('/tm2/categories', async (req, res) => {
  try {
    // Mock TM2 categories
    const tm2Categories = [
      {
        code: 'TM2.1',
        title: 'Traditional medicine disorders of nervous system function',
        description: 'Disorders affecting mind, consciousness, and nervous system'
      },
      {
        code: 'TM2.2', 
        title: 'Traditional medicine disorders of digestive function',
        description: 'Disorders affecting digestion, absorption, and elimination'
      },
      {
        code: 'TM2.3',
        title: 'Traditional medicine disorders of respiratory function',
        description: 'Disorders affecting breathing and respiratory system'
      }
    ];
    
    res.json({
      totalCategories: tm2Categories.length,
      categories: tm2Categories
    });
    
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve TM2 categories',
      details: error.message
    });
  }
});

module.exports = router;