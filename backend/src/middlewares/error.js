const mongoose = require('mongoose');
const { errorResponse } = require('../utils/response');

/**
 * Custom Class for API Errors
 */
class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Middleware to convert non-ApiError errors to ApiError
 */
const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    const statusCode =
      error.statusCode || error instanceof mongoose.Error ? 400 : 500;
    const message = error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, false, err.stack);
  }
  next(error);
};

/**
 * Middleware to handle formatted ApiErrors
 */
const errorHandler = (err, req, res, next) => {
  const { statusCode, message } = err;

  // For safety, only log full details in non-production environments
  const responseMessage = message;
  
  const response = errorResponse(responseMessage);
  
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    console.error(err);
  }

  res.status(statusCode).json(response);
};

module.exports = {
  ApiError,
  errorConverter,
  errorHandler
};
