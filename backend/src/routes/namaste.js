const express = require('express');
const router = express.Router();
const NAMASTEService = require('../../services/namasteService');

// GET /api/namaste/search?q=term
router.get('/search', async (req, res) => {
  try {
    const { q, limit, category, ayushSystem, includeICD } = req.query;
    
    if (!q) {
      return res.status(400).json({
        error: 'Search query parameter "q" is required'
      });
    }

    // Create service instance
    const namasteService = new NAMASTEService();
    const results = await namasteService.searchCodes(q, {
      limit: limit ? parseInt(limit) : 10,
      category,
      ayushSystem
    });
    
    // Enhance results with ICD mappings by default
    const enhancedResults = await Promise.all(
      results.map(async (item) => {
        try {
          // Get ICD-11 translation for each NAMASTE code
          const translation = await namasteService.translateToICD11(item);
          
          // Extract ICD codes for display
          const icdMappings = translation.icdMappings || [];
          let icdTM2 = '';
          let icdBiomedicine = '';
          
          if (icdMappings.length > 0) {
            // Use first mapping as primary
            const primaryMapping = icdMappings[0];
            icdTM2 = primaryMapping.icd11Code || '';
            
            // Look for biomedicine mapping if available
            const bioMapping = icdMappings.find(m => 
              m.icd11Title && m.icd11Title.toLowerCase().includes('biomedicine')
            );
            icdBiomedicine = bioMapping ? bioMapping.icd11Code : primaryMapping.icd11Code || '';
          }
          
          return {
            ...item,
            icdTM2: icdTM2,
            icdBiomedicine: icdBiomedicine,
            icdMappings: icdMappings,
            translation: translation.cached ? 'cached' : 'fresh'
          };
        } catch (error) {
          return {
            ...item,
            icdTM2: '',
            icdBiomedicine: '',
            icdMappings: [],
            translation: 'failed'
          };
        }
      })
    );
    
    res.json({
      query: q,
      totalResults: enhancedResults.length,
      results: enhancedResults
    });
    
  } catch (error) {
    res.status(500).json({
      error: 'Search failed',
      details: error.message
    });
  }
});

// GET /api/namaste/code/:code
router.get('/code/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const namasteService = new NAMASTEService();
    const result = namasteService.getCodeByCode(code);
    
    if (!result) {
      return res.status(404).json({
        error: 'NAMASTE code not found',
        code: code
      });
    }
    
    res.json(result);
    
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve NAMASTE code',
      details: error.message
    });
  }
});

// GET /api/namaste/all
router.get('/all', async (req, res) => {
  try {
    const namasteService = new NAMASTEService();
    const results = namasteService.getAllCodes();
    
    res.json({
      totalCodes: results.length,
      codes: results
    });
    
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve all codes',
      details: error.message
    });
  }
});

// GET /api/namaste/translate/:code
router.get('/translate/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const namasteService = new NAMASTEService();
    const namasteCode = namasteService.getCodeByCode(code);
    
    if (!namasteCode) {
      return res.status(404).json({
        error: 'NAMASTE code not found for translation',
        code: code
      });
    }
    
    // Get ICD-11 translation
    const translation = await namasteService.translateToICD11(namasteCode);
    
    res.json(translation);
    
  } catch (error) {
    res.status(500).json({
      error: 'Translation failed',
      details: error.message
    });
  }
});

module.exports = router;