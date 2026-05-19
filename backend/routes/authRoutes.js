const express = require('express');
const router = express.Router();
const { signup, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateAuth } = require('../middleware/validationMiddleware');

// POST /api/auth/signup - register new user
router.post('/signup', validateAuth, signup);

// POST /api/auth/login - login user
router.post('/login', validateAuth, login);

// GET /api/auth/me - get current user profile (protected)
router.get('/me', protect, getMe);

module.exports = router;
