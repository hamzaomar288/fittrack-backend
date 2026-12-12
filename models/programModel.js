// Import the database connection pool
const { pool } = require('../db');

// Get all training programs
const getAllPrograms = async () => {
    const [rows] = await pool.query(
        'SELECT * FROM programs ORDER BY id ASC'
    );

    return rows;
};

// Get one training program by ID
const getProgramById = async (id) => {
    const [rows] = await pool.execute(
        'SELECT * FROM programs WHERE id = ?',
        [id]
    );

    return rows[0];
};

// Create a new training program
const createProgram = async (name, description, duration) => {
    const [result] = await pool.execute(
        'INSERT INTO programs (name, description, duration) VALUES (?, ?, ?)',
        [name, description, duration]
    );

    return result.insertId;
};

// Update an existing training program
const updateProgram = async (id, name, description, duration) => {
    const [result] = await pool.execute(
        'UPDATE programs SET name = ?, description = ?, duration = ? WHERE id = ?',
        [name, description, duration, id]
    );

    return result.affectedRows;
};

// Delete a training program
const deleteProgram = async (id) => {
    const [result] = await pool.execute(
        'DELETE FROM programs WHERE id = ?',
        [id]
    );

    return result.affectedRows;
};

// Export the database functions
module.exports = {
    getAllPrograms,
    getProgramById,
    createProgram,
    updateProgram,
    deleteProgram
};