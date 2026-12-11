// Import Express
const express = require('express');

// Import registration controller
const { register } = require('../controllers/authController.js');

// Create router
const router = express.Router();

// Registration endpoint
router.post('/register', register);

// Export router
module.exports = router;