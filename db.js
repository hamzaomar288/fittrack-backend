// Import MySQL with Promise support
const mysql = require('mysql2/promise');
// Create a pool of database connections
const pool = mysql.createPool({
    host: process.env.DB_HOST,         // Database address
    user: process.env.DB_USER,         // Database username
    password: process.env.DB_PASSWORD, // Database password
    database: process.env.DB_NAME      // Database name
});
// Function to test the database connection
const initializeDatabase = async () => {
    // Execute a simple SQL query
    await pool.query('SELECT 1');
    // Display a successful connection message
    console.log('Database connected successfully');
};
// Export the pool and initialization function
module.exports = { pool, initializeDatabase };