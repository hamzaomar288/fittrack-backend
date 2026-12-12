// Import Express
const express = require('express');
// Import authentication controllers
const {
    register,
    login
} = require('../controllers/authController.js');
// Create an Express router
const router = express.Router();
// Registration endpoint
router.post('/register', register);
// Login endpoint
router.post('/login', login);
// Export the router
module.exports = router;