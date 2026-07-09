const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config');
const { ApiError, errorConverter, errorHandler } = require('./middlewares/error');
const { successResponse } = require('./utils/response');
const connectDB = require('./database/db');
const routes = require('./routes');



const app = express();

// Request logging middleware
if (config.env !== 'test') {
  app.use(morgan('dev'));
}

// Security headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: '*', // We can restrict this in production (e.g., frontend URL)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON request body
app.use(express.json());

// Parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// Basic Welcome & Health Check Routes
app.get('/', (req, res) => {
  res.status(200).json(successResponse('Welcome to the ZenTask API. Use /api for routes.', {
    status: 'online',
    version: '1.0.0',
    timestamp: new Date()
  }));
});

app.get('/api/health', (req, res) => {
  res.status(200).json(successResponse('API is healthy and running', {
    timestamp: new Date(),
    env: config.env
  }));
});

// API routes
app.use('/api', routes);


// Send back a 404 error for any unknown api request
app.use((req, res, next) => {
  next(new ApiError(404, 'Endpoint not found'));
});

// Convert error to ApiError, if needed
app.use(errorConverter);

// Handle error
app.use(errorHandler);

// Start the server only after database is connected
let server;
connectDB().then(() => {
  server = app.listen(config.port, () => {
    console.log(`Server started on port ${config.port} in ${config.env} mode`);
  });
});


// Handle unhandled promise rejections and uncaught exceptions gracefully
const unexpectedErrorHandler = (error) => {
  console.error('Unexpected error:', error);
  if (server) {
    server.close(() => {
      console.log('Server closed');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

module.exports = app;
