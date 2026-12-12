const { pool } = require('../db');

// Get overall gym statistics
async function getDashboard() {
    const [rows] = await pool.execute(
        `SELECT
            (SELECT COUNT(*) FROM users)
                AS total_users,

            (SELECT COUNT(*) FROM users
                WHERE role = 'user')
                AS total_members,

            (SELECT COUNT(*) FROM users
                WHERE role = 'admin')
                AS total_admins,

            (SELECT COUNT(*) FROM programs)
                AS total_programs,

            (SELECT COUNT(*) FROM schedules)
                AS total_schedules,

            (SELECT COUNT(*) FROM bookings)
                AS total_bookings,

            (SELECT COUNT(*) FROM bookings
                WHERE status = 'pending')
                AS pending_bookings,

            (SELECT COUNT(*) FROM bookings
                WHERE status = 'confirmed')
                AS confirmed_bookings,

            (SELECT COUNT(*) FROM bookings
                WHERE status = 'cancelled')
                AS cancelled_bookings,

            (SELECT COUNT(*) FROM workouts)
                AS total_workouts,

            (SELECT COALESCE(SUM(duration), 0)
                FROM workouts)
                AS total_training_minutes`
    );

    return rows[0];
}

// Get registered users without passwords
async function getMembers() {
    const [rows] = await pool.execute(
        `SELECT
            id,
            name,
            email,
            role,
            created_at
        FROM users
        ORDER BY id ASC`
    );

    return rows;
}

// Get booking statistics for each program
async function getBookingStatistics() {
    const [rows] = await pool.execute(
        `SELECT
            p.id AS program_id,
            p.name AS program_name,

            COUNT(b.id) AS total_bookings,

            SUM(CASE
                WHEN b.status = 'pending'
                THEN 1 ELSE 0
            END) AS pending_bookings,

            SUM(CASE
                WHEN b.status = 'confirmed'
                THEN 1 ELSE 0
            END) AS confirmed_bookings,

            SUM(CASE
                WHEN b.status = 'cancelled'
                THEN 1 ELSE 0
            END) AS cancelled_bookings

        FROM programs p

        LEFT JOIN schedules s
            ON p.id = s.program_id

        LEFT JOIN bookings b
            ON s.id = b.schedule_id

        GROUP BY p.id, p.name
        ORDER BY p.id ASC`
    );

    return rows;
}

// Get session capacity and available places
async function getSessionStatistics() {
    const [rows] = await pool.execute(
        `SELECT
            s.id AS schedule_id,
            p.name AS program_name,
            s.session_date,
            s.start_time,
            s.capacity,

            COUNT(b.id) AS occupied_places,

            s.capacity - COUNT(b.id)
                AS available_places

        FROM schedules s

        JOIN programs p
            ON s.program_id = p.id

        LEFT JOIN bookings b
            ON s.id = b.schedule_id
            AND b.status IN ('pending', 'confirmed')

        GROUP BY
            s.id,
            p.name,
            s.session_date,
            s.start_time,
            s.capacity

        ORDER BY s.session_date ASC,
                 s.start_time ASC`
    );

    return rows;
}

// Export model functions
module.exports = {
    getDashboard,
    getMembers,
    getBookingStatistics,
    getSessionStatistics
};