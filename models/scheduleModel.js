// Import database connection
const { pool } = require('../db');

// Retrieve all schedules
const getAllSchedules = async () => {

    const [rows] = await pool.execute(`
        SELECT schedules.*,
               programs.name AS program_name
        FROM schedules
        JOIN programs
        ON schedules.program_id = programs.id
        ORDER BY session_date, start_time
    `);

    return rows;
};

// Retrieve one schedule
const getScheduleById = async (id) => {

    const [rows] = await pool.execute(`
        SELECT schedules.*,
               programs.name AS program_name
        FROM schedules
        JOIN programs
        ON schedules.program_id = programs.id
        WHERE schedules.id = ?
    `, [id]);

    return rows[0];
};

// Create a schedule
const createSchedule = async (
    program_id,
    session_date,
    start_time,
    capacity
) => {

    const [result] = await pool.execute(`
        INSERT INTO schedules
        (program_id, session_date, start_time, capacity)
        VALUES (?, ?, ?, ?)
    `, [
        program_id,
        session_date,
        start_time,
        capacity
    ]);

    return getScheduleById(result.insertId);
};

// Update a schedule safely
const updateSchedule = async (
    id,
    program_id,
    session_date,
    start_time,
    capacity
) => {

    const connection = await pool.getConnection();

    try {

        await connection.beginTransaction();

        // Lock the schedule
        const [schedules] = await connection.execute(
            `SELECT id FROM schedules
             WHERE id = ? FOR UPDATE`,
            [id]
        );

        // Check whether the schedule exists
        if (!schedules.length) {

            await connection.rollback();

            return null;
        }

        // Count active bookings
        const [rows] = await connection.execute(
            `SELECT COUNT(*) AS total
             FROM bookings
             WHERE schedule_id = ?
             AND status IN ('pending', 'confirmed')`,
            [id]
        );

        // Prevent invalid capacity
        if (rows[0].total > capacity) {

            const error = new Error(
                'Capacity below active bookings'
            );

            error.code = 'CAPACITY_TOO_LOW';

            throw error;
        }

        // Update schedule information
        await connection.execute(`
            UPDATE schedules
            SET program_id = ?,
                session_date = ?,
                start_time = ?,
                capacity = ?
            WHERE id = ?
        `, [
            program_id,
            session_date,
            start_time,
            capacity,
            id
        ]);

        await connection.commit();

    } catch (error) {

        await connection.rollback();

        throw error;

    } finally {

        connection.release();
    }

    return getScheduleById(id);
};

// Delete a schedule
const deleteSchedule = async (id) => {

    const [result] = await pool.execute(
        'DELETE FROM schedules WHERE id = ?',
        [id]
    );

    return result.affectedRows;
};

// Export model functions
module.exports = {
    getAllSchedules,
    getScheduleById,
    createSchedule,
    updateSchedule,
    deleteSchedule
};