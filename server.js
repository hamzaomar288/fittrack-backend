// Load environment variables from .env
require('dotenv').config();
// Import Express app from index.js
const { app } = require('./index.js');
// Import database function from db.js
const { initializeDatabase } = require('./db.js');
// Read server configuration
const PORT = Number(process.env.PORT) || 3000;
const HOSTNAME = process.env.HOSTNAME || '127.0.0.1';
// Function to start the server
const startServer = async () => {
    try {
        // Connect to the database first
        await initializeDatabase();
        // Start the HTTP server
        app.listen(PORT, HOSTNAME, () => {
            // Display the server address
            console.log(`Server is running at http://${HOSTNAME}:${PORT}`);
        });
    } catch (error) {
        // Display startup errors
        console.error('Failed to start server:', error.message);
        // Stop the application
        process.exit(1);
    }
};
// Execute the function
startServer();