// Import database connection
const { pool } = require('../db');

// Find a user by email
const findUserByEmail = async (email) => {

    const [rows] = await pool.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
    );

    return rows[0];
};

// Create a new member
const createUser = async (name, email, password) => {

    const [result] = await pool.execute(
        `INSERT INTO users
         (name, email, password, role)
         VALUES (?, ?, ?, ?)`,
        [name, email, password, 'user']
    );

    return result.insertId;
};

// Find a user by ID without returning passwords
const findUserById = async (id) => {

    const [rows] = await pool.execute(
        `SELECT id, name, email, role
         FROM users
         WHERE id = ?`,
        [id]
    );

    return rows[0];
};

// Export database functions
module.exports = {
    findUserByEmail,
    createUser,
    findUserById
};