const express = require('express');
const router = express.Router();

// Mock authentication endpoint for demo
router.post('/login', async (req, res) => {
  try {
    const { abhaId, password } = req.body;
    
    // Mock ABHA validation
    if (abhaId && password) {
      const mockToken = 'demo-jwt-token';
      
      res.json({
        success: true,
        token: mockToken,
        user: {
          id: 'user-123',
          abhaId: abhaId,
          name: 'Dr. Demo Clinician',
          role: 'clinician',
          facility: 'Demo Ayush Hospital',
          specialization: 'Ayurveda'
        }
      });
    } else {
      res.status(400).json({
        error: 'ABHA ID and password required'
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// Get user profile
router.get('/profile', (req, res) => {
  res.json({
    user: req.user
  });
});

module.exports = router;