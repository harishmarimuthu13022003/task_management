const catchAsync = require('../utils/catchAsync');
const authService = require('../services/auth.service');
const { successResponse } = require('../utils/response');

/**
 * Handle user registration
 */
const signup = catchAsync(async (req, res) => {
  const { user, token } = await authService.createUser(req.body);
  res.status(201).json(successResponse('User registered successfully', { user, token }));
});

/**
 * Handle user login
 */
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUserWithEmailAndPassword(email, password);
  res.status(200).json(successResponse('User logged in successfully', { user, token }));
});

/**
 * Fetch authenticated user profile
 */
const getProfile = catchAsync(async (req, res) => {
  // req.user is set by auth middleware
  res.status(200).json(successResponse('Profile fetched successfully', { user: req.user }));
});

module.exports = {
  signup,
  login,
  getProfile
};
