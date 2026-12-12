// Import Express
const express = require('express');
// Import authentication functions
const {
    register,
    login,
    getCurrentUser,
    logout
} = require('../controllers/authController');
// Create the authentication router
const router = express.Router();
// Registration endpoint
router.post('/register', register);
// Login endpoint
router.post('/login', login);
// Currnt user endpoint
router.get('/me', getCurrentUser);
// Logout endpoint
router.post('/logout', logout);
// Export the router
module.exports = router;