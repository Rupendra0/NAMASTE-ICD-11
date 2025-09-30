const auditLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Log request details
  const auditData = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id || 'anonymous',
    abhaId: req.user?.abhaId || null,
    facility: req.user?.facility || null
  };

  // Override res.json to capture response data
  const originalJson = res.json;
  res.json = function(data) {
    const responseTime = Date.now() - startTime;
    
    // Log audit trail only for errors or in development
    if (res.statusCode >= 400 || process.env.NODE_ENV === 'development') {
      const winston = require('winston');
      const logger = winston.createLogger({
        transports: [new winston.transports.Console()]
      });
      
      logger.info('API Request', {
        ...auditData,
        statusCode: res.statusCode,
        responseTime: `${responseTime}ms`,
        responseSize: JSON.stringify(data).length
      });
    }
    
    return originalJson.call(this, data);
  };

  next();
};

module.exports = auditLogger;