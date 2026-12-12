// Import required modules
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Create the database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    dateStrings: ['DATE'],

    // Enable secure MySQL connection
    ssl: {
        ca: fs.readFileSync(
            path.join(__dirname, 'certificates', 'mysql-ca.pem')
        ),
        rejectUnauthorized: true
    }
});

// Verify database tables
const initializeDatabase = async () => {

    const tables = [
        'users',
        'programs',
        'schedules',
        'bookings',
        'workouts',
        'sessions'
    ];

    for (const table of tables) {

        await pool.query(
            `SELECT 1 FROM ${table} LIMIT 1`
        );

        console.log(`${table} table is ready`);
    }

    // Remove expired sessions
    await pool.execute(
        'DELETE FROM sessions WHERE expires_at <= ?',
        [Date.now()]
    );
};

// Export database functions
module.exports = {
    pool,
    initializeDatabase
};