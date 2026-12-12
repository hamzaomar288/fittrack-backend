// Import Express
const express = require('express');
// Import authentication controllers
const {
    register,
    login,
    getCurrentUser,
    logout
} = require('../controllers/authController');
// Import authentication middleware
const {
    requireAuth
} = require('../middleware/authMiddleware');
// Create the router
const router = express.Router();
// Public registration endpoint
router.post('/register', register);
// Public login endpoint
router.post('/login', login);
// Protected current user endpoint
router.get('/me', requireAuth, getCurrentUser);
// Logout endpoint
router.post('/logout', logout);
// Export the router
module.exports = router;