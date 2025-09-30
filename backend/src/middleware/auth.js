const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ 
        error: 'Access denied. No token provided.',
        errorCode: 'NO_TOKEN'
      });
    }

    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : authHeader;

    // For demo purposes, accept "demo" token
    if (token === 'demo') {
      req.user = {
        id: 'demo-user',
        role: 'clinician',
        abhaId: 'ABHA-DEMO-123',
        facility: 'Demo Ayush Clinic'
      };
      return next();
    }

    // JWT verification for production tokens
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
    
  } catch (error) {
    res.status(401).json({ 
      error: 'Invalid token.',
      errorCode: 'INVALID_TOKEN'
    });
  }
};

module.exports = authMiddleware;