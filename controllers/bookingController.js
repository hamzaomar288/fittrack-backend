const Booking = require('../models/bookingModel');

const {
    sendNotification,
    notifyAdmins
} = require('../services/notificationService');

// Create a booking
async function createBooking(req, res) {

    try {

        const { schedule_id } = req.body;
        const userId = req.user.id;

        // Validate schedule ID
        if (!Number.isInteger(schedule_id) ||
            schedule_id <= 0) {

            return res.status(400).json({
                message: 'A valid schedule ID is required'
            });
        }

        const result = await Booking.createBooking(
            userId,
            schedule_id
        );

        if (result.error === 'NOT_FOUND') {
            return res.status(404).json({
                message: 'Schedule not found'
            });
        }

        if (result.error === 'DUPLICATE') {
            return res.status(409).json({
                message: 'You already booked this session'
            });
        }

        if (result.error === 'FULL') {
            return res.status(409).json({
                message: 'This session is full'
            });
        }

        const booking = await Booking.getBookingById(
            result.id
        );

        // Notify administrators about the new booking
        await notifyAdmins({
            type: 'booking_created',
            message: 'A new booking has been created',
            booking_id: result.id,
            user_id: userId,
            schedule_id: schedule_id
        });

        return res.status(201).json({
            message: 'Booking created successfully',
            booking
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Get the logged-in user's bookings
async function getMyBookings(req, res) {

    try {

        const bookings = await Booking.getUserBookings(
            req.user.id
        );

        return res.status(200).json(bookings);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Get all bookings - administrator only
async function getAllBookings(req, res) {

    try {

        const bookings = await Booking.getAllBookings();

        return res.status(200).json(bookings);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Get a single booking
async function getBookingById(req, res) {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid booking ID'
            });
        }

        const booking = await Booking.getBookingById(id);

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        // Check booking ownership
        if (
            booking.user_id !== req.user.id &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                message: 'Access denied'
            });
        }

        return res.status(200).json(booking);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Cancel a booking
async function cancelBooking(req, res) {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid booking ID'
            });
        }

        const booking = await Booking.getBookingById(id);

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        const isAdmin = req.user.role === 'admin';

        if (
            booking.user_id !== req.user.id &&
            !isAdmin
        ) {
            return res.status(403).json({
                message: 'Access denied'
            });
        }

        const affectedRows = await Booking.cancelBooking(
            id,
            req.user.id,
            isAdmin
        );

        if (affectedRows === 0) {
            return res.status(409).json({
                message: 'Booking is already cancelled'
            });
        }

        // Notify the booking owner
        await sendNotification(booking.user_id, {
            type: 'booking_cancelled',
            message: 'Your booking has been cancelled',
            booking_id: id,
            status: 'cancelled'
        });

        // Notify administrators
        await notifyAdmins({
            type: 'booking_cancelled',
            message: 'A booking has been cancelled',
            booking_id: id,
            user_id: booking.user_id
        });

        return res.status(200).json({
            message: 'Booking cancelled successfully'
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Administrator updates booking status
async function updateBookingStatus(req, res) {

    try {

        const id = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid booking ID'
            });
        }

        if (!['confirmed', 'cancelled'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid booking status'
            });
        }

        const booking = await Booking.getBookingById(id);

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        let affectedRows;

        if (status === 'confirmed') {

            affectedRows = await Booking.confirmBooking(id);

        } else {

            affectedRows = await Booking.cancelBooking(
                id,
                req.user.id,
                true
            );
        }

        if (affectedRows === 0) {
            return res.status(409).json({
                message: 'Invalid booking status transition'
            });
        }

        // Notify the booking owner
        await sendNotification(booking.user_id, {
            type: 'booking_status_updated',
            message: `Your booking has been ${status}`,
            booking_id: id,
            status: status
        });

        // Notify administrators about cancellations
        if (status === 'cancelled') {

            await notifyAdmins({
                type: 'booking_cancelled',
                message: 'A booking has been cancelled',
                booking_id: id,
                user_id: booking.user_id
            });
        }

        return res.status(200).json({
            message: 'Booking status updated successfully',
            booking: await Booking.getBookingById(id)
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Export controller functions
module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingById,
    cancelBooking,
    updateBookingStatus
};