const express = require('express');
const router = express.Router();

// Mock analytics data for demo
let analyticsData = {
  totalSearches: 1247,
  totalTranslations: 892,
  totalEncounters: 534,
  popularTerms: [
    { term: 'Vata Dosha', searches: 156, code: 'NAM001' },
    { term: 'Pitta Dosha', searches: 134, code: 'NAM002' },
    { term: 'Kapha Dosha', searches: 112, code: 'NAM003' },
    { term: 'Amavata', searches: 89, code: 'NAM006' },
    { term: 'Madhumeha', searches: 78, code: 'NAM007' }
  ],
  geographicDistribution: [
    { state: 'Kerala', encounters: 89, percentage: 16.7 },
    { state: 'Karnataka', encounters: 76, percentage: 14.2 },
    { state: 'Tamil Nadu', encounters: 68, percentage: 12.7 },
    { state: 'Maharashtra', encounters: 54, percentage: 10.1 },
    { state: 'Gujarat', encounters: 43, percentage: 8.1 }
  ],
  monthlyTrends: [
    { month: 'Jan', searches: 89, translations: 67, encounters: 45 },
    { month: 'Feb', searches: 95, translations: 72, encounters: 48 },
    { month: 'Mar', searches: 112, translations: 84, encounters: 56 },
    { month: 'Apr', searches: 134, translations: 98, encounters: 63 },
    { month: 'May', searches: 156, translations: 118, encounters: 78 }
  ]
};

// GET /api/analytics/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    res.json({
      summary: {
        totalSearches: analyticsData.totalSearches,
        totalTranslations: analyticsData.totalTranslations,
        totalEncounters: analyticsData.totalEncounters,
        activeUsers: 147,
        systemUptime: '99.8%'
      },
      popularTerms: analyticsData.popularTerms,
      geographicDistribution: analyticsData.geographicDistribution,
      monthlyTrends: analyticsData.monthlyTrends,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve analytics data',
      details: error.message
    });
  }
});

// GET /api/analytics/morbidity
router.get('/morbidity', async (req, res) => {
  try {
    const morbidityData = {
      topConditions: [
        { condition: 'Vata Dosha Imbalance', code: 'NAM001', cases: 156, trend: '+12%' },
        { condition: 'Pitta Dosha Vitiation', code: 'NAM002', cases: 134, trend: '+8%' },
        { condition: 'Amavata', code: 'NAM006', cases: 89, trend: '+15%' },
        { condition: 'Madhumeha', code: 'NAM007', cases: 78, trend: '+5%' },
        { condition: 'Raktapitta', code: 'NAM005', cases: 67, trend: '-3%' }
      ],
      seasonalPatterns: {
        summer: ['Pitta Dosha Vitiation', 'Raktapitta'],
        monsoon: ['Vata Dosha Imbalance', 'Amavata'],
        winter: ['Kapha Dosha Excess', 'Kasa']
      },
      ageDistribution: [
        { ageGroup: '0-18', percentage: 12, commonConditions: ['Kasa', 'Swasa'] },
        { ageGroup: '19-35', percentage: 28, commonConditions: ['Vata Dosha', 'Pitta Dosha'] },
        { ageGroup: '36-55', percentage: 35, commonConditions: ['Madhumeha', 'Yakrit Vikar'] },
        { ageGroup: '56+', percentage: 25, commonConditions: ['Hridroga', 'Amavata'] }
      ],
      timestamp: new Date().toISOString()
    };
    
    res.json(morbidityData);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve morbidity data',
      details: error.message
    });
  }
});

// GET /api/analytics/mapping-quality
router.get('/mapping-quality', async (req, res) => {
  try {
    const mappingQuality = {
      averageConfidence: 92.3,
      highConfidenceMappings: 89, // >90% confidence
      mediumConfidenceMappings: 8, // 70-90% confidence
      lowConfidenceMappings: 3, // <70% confidence
      totalMappings: 100,
      qualityMetrics: {
        semanticAccuracy: 94.2,
        clinicalRelevance: 91.8,
        interoperability: 96.5,
        completeness: 88.7
      },
      improvementSuggestions: [
        'Review low-confidence mappings for NAM004, NAM015',
        'Add more synonyms for better search accuracy',
        'Validate TM2 mappings with clinical experts'
      ],
      timestamp: new Date().toISOString()
    };
    
    res.json(mappingQuality);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve mapping quality data',
      details: error.message
    });
  }
});

// POST /api/analytics/track (renamed from /event to avoid ad-blocker blocking)
// Also available at /api/metrics/track as fallback
router.post('/track', async (req, res) => {
  try {
    const { eventType, data } = req.body;
    
    // Mock event tracking
    switch (eventType) {
      case 'search':
        analyticsData.totalSearches++;
        break;
      case 'translation':
        analyticsData.totalTranslations++;
        break;
      case 'encounter':
        analyticsData.totalEncounters++;
        break;
    }
    
    res.json({
      success: true,
      eventType,
      timestamp: new Date().toISOString(),
      message: 'Event tracked successfully'
    });
    
  } catch (error) {
    res.status(500).json({
      error: 'Failed to track event',
      details: error.message
    });
  }
});

module.exports = router;