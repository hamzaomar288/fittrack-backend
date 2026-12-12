// Import Express
const express = require('express');

// Import the program controller
const programController = require('../controllers/programController');

// Import authentication middleware
const { requireAuth } = require('../middleware/authMiddleware');

// Import administrator middleware
const { requireAdmin } = require('../middleware/roleMiddleware');

// Create the router
const router = express.Router();

// Allow logged-in users to view all programs
router.get(
    '/',
    requireAuth,
    programController.getAllPrograms
);

// Allow logged-in users to view one program
router.get(
    '/:id',
    requireAuth,
    programController.getProgramById
);

// Allow administrators to create programs
router.post(
    '/',
    requireAuth,
    requireAdmin,
    programController.createProgram
);

// Allow administrators to update programs
router.put(
    '/:id',
    requireAuth,
    requireAdmin,
    programController.updateProgram
);

// Allow administrators to delete programs
router.delete(
    '/:id',
    requireAuth,
    requireAdmin,
    programController.deleteProgram
);

// Export the router
module.exports = router;