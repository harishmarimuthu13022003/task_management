const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const { ApiError } = require('./error');
const catchAsync = require('../utils/catchAsync');

/**
 * Authentication Middleware for protected routes
 */
const auth = catchAsync(async (req, res, next) => {
  let token;
  
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  if (!token) {
    throw new ApiError(401, 'Please authenticate: No token provided');
  }

  try {
    // Verify the JWT token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Check if the user associated with token exists
    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'User associated with this token no longer exists');
    }
    
    // Attach user to req object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Session expired. Please log in again');
    }
    throw new ApiError(401, 'Please authenticate: Invalid token');
  }
});

module.exports = auth;
