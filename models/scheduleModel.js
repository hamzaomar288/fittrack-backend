// Import the database connection
const { pool } = require('../db');

// Retrieve all schedules
const getAllSchedules = async () => {
    const [rows] = await pool.query(`
        SELECT schedules.*, programs.name AS program_name
        FROM schedules
        JOIN programs ON schedules.program_id = programs.id
        ORDER BY session_date, start_time
    `);

    return rows;
};

// Retrieve one schedule by ID
const getScheduleById = async (id) => {
    const [rows] = await pool.query(`
        SELECT schedules.*, programs.name AS program_name
        FROM schedules
        JOIN programs ON schedules.program_id = programs.id
        WHERE schedules.id = ?
    `, [id]);

    return rows[0];
};

// Create a new schedule
const createSchedule = async (
    program_id, session_date, start_time, capacity
) => {
    const [result] = await pool.query(`
        INSERT INTO schedules
        (program_id, session_date, start_time, capacity)
        VALUES (?, ?, ?, ?)
    `, [program_id, session_date, start_time, capacity]);

    return getScheduleById(result.insertId);
};

// Update an existing schedule
const updateSchedule = async (
    id, program_id, session_date, start_time, capacity
) => {
    await pool.query(`
        UPDATE schedules
        SET program_id = ?,
            session_date = ?,
            start_time = ?,
            capacity = ?
        WHERE id = ?
    `, [program_id, session_date, start_time, capacity, id]);

    return getScheduleById(id);
};

// Delete a schedule
const deleteSchedule = async (id) => {
    const [result] = await pool.query(
        'DELETE FROM schedules WHERE id = ?',
        [id]
    );

    return result.affectedRows;
};

// Export the model functions
module.exports = {
    getAllSchedules,
    getScheduleById,
    createSchedule,
    updateSchedule,
    deleteSchedule
};