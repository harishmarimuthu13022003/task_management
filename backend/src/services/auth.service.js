const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');
const { ApiError } = require('../middlewares/error');

/**
 * Generate a JWT token for a user
 * @param {object} user - User document
 * @returns {string} token
 */
const generateAuthToken = (user) => {
  const payload = {
    sub: user._id,
    email: user.email
  };
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpirationMinutes
  });
};

/**
 * Register a new user
 * @param {object} userBody - User sign up details
 * @returns {Promise<object>} contains user and token
 */
const createUser = async (userBody) => {
  if (await User.isEmailTaken(userBody.email)) {
    throw new ApiError(400, 'Email is already registered');
  }
  
  const user = await User.create(userBody);
  const token = generateAuthToken(user);
  
  return { user, token };
};

/**
 * Authenticate user credentials
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<object>} contains user and token
 */
const loginUserWithEmailAndPassword = async (email, password) => {
  // Explicitly select password since it has select: false in the model
  const user = await User.findOne({ email }).select('+password');
  
  if (!user || !(await user.isPasswordMatch(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  
  const token = generateAuthToken(user);
  
  // Convert mongoose object to plain object and remove password
  const userObj = user.toJSON();
  
  return { user: userObj, token };
};

/**
 * Get user profile by ID
 * @param {string} userId - User ID
 * @returns {Promise<object>} user
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
};

module.exports = {
  createUser,
  loginUserWithEmailAndPassword,
  getUserById,
  generateAuthToken
};
