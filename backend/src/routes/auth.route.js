const express = require('express');
const validate = require('../middlewares/validate');
const authValidator = require('../validators/auth.validator');
const authController = require('../controllers/auth.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// Signup Route
router.post('/signup', validate(authValidator.signup), authController.signup);

// Login Route
router.post('/login', validate(authValidator.login), authController.login);

// Profile Route (Protected)
router.get('/profile', auth, authController.getProfile);

module.exports = router;
