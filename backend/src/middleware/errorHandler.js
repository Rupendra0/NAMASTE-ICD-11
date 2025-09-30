const errorHandler = (err, req, res, next) => {
  const winston = require('winston');
  const logger = winston.createLogger({
    transports: [new winston.transports.Console()]
  });
  
  logger.error('API Error', { 
    message: err.message, 
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  // Default error response
  let error = {
    message: err.message || 'Internal server error',
    status: err.status || 500,
    timestamp: new Date().toISOString(),
    path: req.path
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    error.status = 400;
    error.message = 'Validation failed';
    error.details = err.details;
  }

  if (err.name === 'UnauthorizedError') {
    error.status = 401;
    error.message = 'Unauthorized access';
  }

  if (err.code === 'FHIR_VALIDATION_ERROR') {
    error.status = 400;
    error.message = 'FHIR validation failed';
    error.fhirIssues = err.issues;
  }

  // Don't leak error details in production
  if (process.env.NODE_ENV === 'production') {
    delete error.stack;
    if (error.status === 500) {
      error.message = 'Internal server error';
    }
  } else {
    error.stack = err.stack;
  }

  res.status(error.status).json({ error });
};

module.exports = errorHandler;