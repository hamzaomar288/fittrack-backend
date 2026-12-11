// Import the Express package
const express = require('express');
// Import getHealth from the controllers folder
const { getHealth } = require('../controllers/healthController');
// Create a router to manage API endpoints
const router = express.Router();
// Connect the GET request to the controller
router.get('/', getHealth);
// Export the router to index.js
module.exports = router;