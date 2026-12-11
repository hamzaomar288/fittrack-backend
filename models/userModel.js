// Import the database connection pool from db.js
const { pool } = require('../db.js');

// Find a user using their email address
const findUserByEmail = async (email) => {

    // Search the users table for the email
    const [rows] = await pool.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
    );

    // Return the user if found
    return rows[0];
};

// Create a new member in the users table
const createUser = async (name, email, password) => {

    // Insert the member information into MySQL
    const [result] = await pool.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, password, 'user']
    );

    // Return the ID of the new member
    return result.insertId;
};

// Export the functions for the controller
module.exports = {
    findUserByEmail,
    createUser
};