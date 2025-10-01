const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const path = require('path');
const winston = require('winston');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
const databaseManager = require('./config/database');
require('dotenv').config();

// Route imports
const authRoutes = require('./src/routes/auth');
const fhirRoutes = require('./src/routes/fhir');
const namasteRoutes = require('./src/routes/namaste');
const icdRoutes = require('./src/routes/icd');
const analyticsRoutes = require('./src/routes/analytics');

// Middleware imports
const authMiddleware = require('./src/middleware/auth');
const errorHandler = require('./src/middleware/errorHandler');
const auditLogger = require('./src/middleware/auditLogger');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Configure enhanced logging
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per window
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Security middleware
app.use(helmet());
app.use(limiter);
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Enhanced logging
app.use(morgan('combined', {
  stream: { write: message => logger.info(message.trim()) }
}));

// Body parsing
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Audit logging
app.use(auditLogger);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/fhir', authMiddleware, fhirRoutes);
app.use('/api/namaste', authMiddleware, namasteRoutes);
app.use('/api/icd', authMiddleware, icdRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
// Alternative route to avoid ad-blocker blocking
app.use('/api/metrics', authMiddleware, analyticsRoutes);

// Enhanced health check endpoint
app.get('/health', (req, res) => {
  const dbHealth = databaseManager.getHealth();
  res.json({ 
    status: dbHealth.connected ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '2.0.0',
    database: dbHealth,
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// Real-time WebSocket connections
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);
  
  socket.on('join-analytics', () => {
    socket.join('analytics');
    logger.info(`Client ${socket.id} joined analytics room`);
  });
  
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// Make io available to routes
app.set('io', io);

// API Documentation
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./docs/swagger.json');

// Dynamic Swagger server configuration
const getSwaggerConfig = () => {
  const config = { ...swaggerDocument };
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? `https://${process.env.RENDER_EXTERNAL_HOSTNAME || 'namaste-icd-11.onrender.com'}`
    : `http://localhost:${process.env.PORT || 3001}`;
  
  config.servers = [
    {
      url: `${baseUrl}/api`,
      description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
    }
  ];
  
  return config;
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(getSwaggerConfig()));

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

// Initialize database and start server
async function startServer() {
  try {
    // Try to connect to MongoDB (non-blocking)
    await databaseManager.connect();
    
    // Start server regardless of database connection status
    server.listen(PORT, () => {
      logger.info(`NAMASTE-ICD11 Terminology Service running on port ${PORT}`);
      logger.info(`API Documentation: http://localhost:${PORT}/api-docs`);
      logger.info(`Health Check: http://localhost:${PORT}/health`);
      logger.info(`Real-time WebSocket: ws://localhost:${PORT}`);
      logger.info(`MongoDB: ${databaseManager.isConnected ? 'Connected' : 'Fallback Mode (In-Memory)'}`);
      
      if (!databaseManager.isConnected) {
        logger.warn(`MongoDB not available - using in-memory storage`);
        logger.info(`To use MongoDB: Install MongoDB and ensure it's running on localhost:27017`);
      }
      
      // Load NAMASTE service after server starts
      const NAMASTEService = require('./services/namasteService');
      new NAMASTEService();
    });
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Shutting down server...');
  await databaseManager.disconnect();
  server.close(() => {
    logger.info('Server shut down successfully');
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down...');
  await databaseManager.disconnect();
  server.close(() => {
    process.exit(0);
  });
});

startServer();

module.exports = { app, server, io };