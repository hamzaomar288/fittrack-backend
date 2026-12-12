// Load environment variables
require('dotenv').config();
// Import the HTTP module
const http = require('http');
// Import the Express app and session middleware
const { app, sessionMiddleware } = require('./index.js');
// Import the database function
const { initializeDatabase } = require('./db.js');
// Import the WebSocket service
const {
    initializeWebSocket
} = require('./services/notificationService');
// Read server configuration
const PORT = Number(process.env.PORT) || 3000;
const HOSTNAME = process.env.HOSTNAME || '127.0.0.1';
// Create a shared HTTP server
const server = http.createServer(app);
// Function to start the server
const startServer = async () => {
    try {
        // Connect to the database first
        await initializeDatabase();
        // Initialize WebSocket notifications
        initializeWebSocket(
            server,
            sessionMiddleware
        );
        // Start the server
        server.listen(PORT, HOSTNAME, () => {
            console.log(
                `Server is running at http://${HOSTNAME}:${PORT}`
            );
            console.log(
                `WebSocket is running at ws://${HOSTNAME}:${PORT}/ws`
            );
        });
    } catch (error) {
        console.error(
            'Failed to start server:',
            error.message
        );

        process.exit(1);
    }
};
// Execute the function
startServer();