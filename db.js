// Import MySQL package
const mysql = require('mysql2/promise');
// Create database connection pool using .env
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Return DATE values as strings to prevent date shifts
    dateStrings: ['DATE']
});
// Initialize the database
const initializeDatabase = async () => {
    // Test the database connection
    await pool.query('SELECT 1');
    console.log('Database connected successfully');
    // 1. Create users table
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);
    console.log('Users table is ready');
    // 2. Create training programs table
    await pool.query(`
        CREATE TABLE IF NOT EXISTS programs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL UNIQUE,
            description TEXT NOT NULL,
            duration INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);
    console.log('Programs table is ready');
    // 3. Create schedules table
    await pool.query(`
        CREATE TABLE IF NOT EXISTS schedules (
            id INT AUTO_INCREMENT PRIMARY KEY,
            program_id INT NOT NULL,
            session_date DATE NOT NULL,
            start_time TIME NOT NULL,
            capacity INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            CHECK (capacity > 0),

            FOREIGN KEY (program_id)
                REFERENCES programs(id)
        );
    `);
    console.log('Schedules table is ready');
    // 4. Create bookings table
    await pool.query(`
        CREATE TABLE IF NOT EXISTS bookings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            schedule_id INT NOT NULL,

            status ENUM('pending', 'confirmed', 'cancelled')
                NOT NULL DEFAULT 'pending',

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id),

            FOREIGN KEY (schedule_id)
                REFERENCES schedules(id),

            UNIQUE (user_id, schedule_id)
        );
    `);
    console.log('Bookings table is ready');
    // 5. Create workouts table
    await pool.query(`
        CREATE TABLE IF NOT EXISTS workouts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            exercise_name VARCHAR(100) NOT NULL,
            sets INT,
            reps INT,
            weight DECIMAL(6,2),
            duration INT NOT NULL,
            workout_date DATE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            CHECK (sets > 0),
            CHECK (reps > 0),
            CHECK (weight >= 0),
            CHECK (duration > 0),

            FOREIGN KEY (user_id)
                REFERENCES users(id)
        );
    `);
    console.log('Workouts table is ready');
    // Confirm that all database tables are ready
    console.log('FitTrack database initialized successfully');
};
// Export pool and function to other JavaScript files
module.exports = { pool, initializeDatabase };