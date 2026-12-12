const express = require('express');

const bookingController = require(
    '../controllers/bookingController'
);

const { requireAuth } = require(
    '../middleware/authMiddleware'
);

const { requireAdmin } = require(
    '../middleware/roleMiddleware'
);

const router = express.Router();

// Create a booking
router.post(
    '/',
    requireAuth,
    bookingController.createBooking
);

// View personal bookings
router.get(
    '/my',
    requireAuth,
    bookingController.getMyBookings
);

// Administrator views all bookings
router.get(
    '/',
    requireAuth,
    requireAdmin,
    bookingController.getAllBookings
);

// View one booking
router.get(
    '/:id',
    requireAuth,
    bookingController.getBookingById
);

// Cancel a booking
router.patch(
    '/:id/cancel',
    requireAuth,
    bookingController.cancelBooking
);

// Administrator updates booking status
router.patch(
    '/:id/status',
    requireAuth,
    requireAdmin,
    bookingController.updateBookingStatus
);

module.exports = router;