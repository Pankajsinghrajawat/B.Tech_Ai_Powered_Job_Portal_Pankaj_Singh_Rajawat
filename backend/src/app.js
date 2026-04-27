const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('express-compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { env } = require('./config/env');
const logger = require('./config/logger');

const app = express();

// 1. Security middleware (CORS se pehle helmet configuration zaroori hai)
app.use(helmet({
  crossOriginResourcePolicy: false, // Taaki images/files load hone mein dikkat na ho
}));

// 2. FIXED CORS MIDDLEWARE
// Humne origin ko array bana diya hai taaki 5173, 5176 aur 3000 dono chalein
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5176',
    'http://localhost:5177',
    'http://localhost:3000',
    env.CORS_ORIGIN // .env se bhi uthayega agar wahan kuch hai toh
  ].filter(Boolean), // Sirf valid strings rakhega
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 3. Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 4. Compression middleware
app.use(compression());

// 5. Logging middleware
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 6. Rate limiting
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many attempts, try after 15 minutes' });
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// 7. API routes (Ensure these files exist)
app.use('/api/auth', require('./modules/auth/route'));
app.use('/api/users', require('./modules/users/route'));
app.use('/api/company', require('./modules/company/route'));
app.use('/api/resumes', require('./modules/resumes/route'));
app.use('/api/analysis', require('./modules/analysis/route'));
app.use('/api/jobs', require('./modules/jobs/route'));
app.use('/api/applications', require('./modules/applications/route'));
app.use('/api/reports', require('./modules/reports/route'));
app.use('/api/interview-questions', require('./modules/interview/route'));
app.use('/api/admin', require('./modules/admin/route'));

// 8. 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found',
    path: req.path 
  });
});

// 8. Error handling middleware
app.use((err, req, res, next) => {
  logger.error(err);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;