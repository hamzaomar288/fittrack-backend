// Import Express
const express = require('express');
// import authentication controllers
const {
    register,
    login,
    getCurrentUser
} = require('../controllers/authController.js');
// Create an Express router
const router = express.Router();
// Registration endpoint
router.post('/register', register);
// Login endpoint
router.post('/login', login);
// Get the currently logged-in member
router.get('/me', getCurrentUser);
// Export the router
module.exports = router;