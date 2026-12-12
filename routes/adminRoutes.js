const express = require('express');

const adminController = require(
    '../controllers/adminController'
);

const { requireAuth } = require(
    '../middleware/authMiddleware'
);

const { requireAdmin } = require(
    '../middleware/roleMiddleware'
);

const router = express.Router();

// Require authentication for all admin routes
router.use(requireAuth);

// Require administrator permissions
router.use(requireAdmin);

// Get overall gym statistics
router.get(
    '/dashboard',
    adminController.getDashboard
);

// Get registered users
router.get(
    '/members',
    adminController.getMembers
);

// Get booking statistics
router.get(
    '/booking-statistics',
    adminController.getBookingStatistics
);

// Get session capacity statistics
router.get(
    '/session-statistics',
    adminController.getSessionStatistics
);

// Export routes
module.exports = router;