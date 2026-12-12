const express = require('express');

const progressController = require(
    '../controllers/progressController'
);

const { requireAuth } = require(
    '../middleware/authMiddleware'
);

const router = express.Router();

// Protect all progress routes
router.use(requireAuth);

// Get overall statistics
router.get('/summary', progressController.getSummary);

// Get statistics for each exercise
router.get(
    '/exercises',
    progressController.getExerciseProgress
);

// Get workout history
router.get('/history', progressController.getHistory);

// Export routes
module.exports = router;