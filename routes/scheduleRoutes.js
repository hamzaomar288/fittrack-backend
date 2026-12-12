// Import Express
const express = require('express');

// Import the schedule controller
const scheduleController = require('../controllers/scheduleController');

// Import authentication middleware
const { requireAuth } = require('../middleware/authMiddleware');

// Import administrator middleware
const { requireAdmin } = require('../middleware/roleMiddleware');

// Create the router
const router = express.Router();

// Allow logged-in users to view all schedules
router.get(
    '/',
    requireAuth,
    scheduleController.getAllSchedules
);

// Allow logged-in users to view one schedule
router.get(
    '/:id',
    requireAuth,
    scheduleController.getScheduleById
);

// Allow administrators to create schedules
router.post(
    '/',
    requireAuth,
    requireAdmin,
    scheduleController.createSchedule
);

// Allow administrators to update schedules
router.put(
    '/:id',
    requireAuth,
    requireAdmin,
    scheduleController.updateSchedule
);

// Allow administrators to delete schedules
router.delete(
    '/:id',
    requireAuth,
    requireAdmin,
    scheduleController.deleteSchedule
);

// Export the router
module.exports = router;