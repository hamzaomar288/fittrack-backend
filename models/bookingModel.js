const { pool } = require('../db');

// Create a new booking safely
async function createBooking(userId, scheduleId) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Lock the schedule during the booking
        const [schedules] = await connection.execute(
            `SELECT id, capacity
             FROM schedules
             WHERE id = ?
             FOR UPDATE`,
            [scheduleId]
        );

        // Check if the schedule exists
        if (schedules.length === 0) {
            await connection.rollback();
            return { error: 'NOT_FOUND' };
        }

        // Check for an existing booking
        const [existing] = await connection.execute(
            `SELECT id, status
             FROM bookings
             WHERE user_id = ? AND schedule_id = ?
             FOR UPDATE`,
            [userId, scheduleId]
        );

        // Prevent duplicate active bookings
        if (
            existing.length > 0 &&
            existing[0].status !== 'cancelled'
        ) {
            await connection.rollback();
            return { error: 'DUPLICATE' };
        }

        // Count occupied places
        const [rows] = await connection.execute(
            `SELECT COUNT(*) AS total
             FROM bookings
             WHERE schedule_id = ?
             AND status IN ('pending', 'confirmed')`,
            [scheduleId]
        );

        // Check session capacity
        if (rows[0].total >= schedules[0].capacity) {
            await connection.rollback();
            return { error: 'FULL' };
        }

        let bookingId;

        // Reactivate a cancelled booking
        if (existing.length > 0) {
            bookingId = existing[0].id;

            await connection.execute(
                `UPDATE bookings
                 SET status = 'pending'
                 WHERE id = ?`,
                [bookingId]
            );
        } else {
            // Insert a new booking
            const [result] = await connection.execute(
                `INSERT INTO bookings
                 (user_id, schedule_id, status)
                 VALUES (?, ?, 'pending')`,
                [userId, scheduleId]
            );

            bookingId = result.insertId;
        }

        await connection.commit();

        return { id: bookingId };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

// Common booking information
const bookingQuery = `
    SELECT
        b.id,
        b.user_id,
        b.schedule_id,
        b.status,
        b.created_at,
        u.name AS member_name,
        p.name AS program_name,
        s.session_date,
        s.start_time
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN schedules s ON b.schedule_id = s.id
    JOIN programs p ON s.program_id = p.id
`;

// Get all bookings
async function getAllBookings() {
    const [rows] = await pool.execute(
        bookingQuery + ' ORDER BY b.id DESC'
    );

    return rows;
}

// Get bookings belonging to one user
async function getUserBookings(userId) {
    const [rows] = await pool.execute(
        bookingQuery +
        ' WHERE b.user_id = ? ORDER BY b.id DESC',
        [userId]
    );

    return rows;
}

// Find a booking by ID
async function getBookingById(id) {
    const [rows] = await pool.execute(
        bookingQuery + ' WHERE b.id = ?',
        [id]
    );

    return rows[0];
}

// Cancel a booking
async function cancelBooking(id, userId, isAdmin) {
    const [result] = await pool.execute(
        `UPDATE bookings
         SET status = 'cancelled'
         WHERE id = ?
         AND status IN ('pending', 'confirmed')
         AND (user_id = ? OR ? = 1)`,
        [id, userId, isAdmin ? 1 : 0]
    );

    return result.affectedRows;
}

// Administrator confirms a pending booking
async function confirmBooking(id) {
    const [result] = await pool.execute(
        `UPDATE bookings
         SET status = 'confirmed'
         WHERE id = ? AND status = 'pending'`,
        [id]
    );

    return result.affectedRows;
}

module.exports = {
    createBooking,
    getAllBookings,
    getUserBookings,
    getBookingById,
    cancelBooking,
    confirmBooking
};