// Load environment variables
require('dotenv').config();
// Import HTTPS and file system modules
const https = require('https');
const fs = require('fs');
const path = require('path');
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
// Function to start the server
const startServer = async () => {
    try {
        // Load HTTPS certificate and private key
        const options = {
            key: fs.readFileSync(
                path.join(__dirname, 'certificates', 'key.pem')
            ),
            cert: fs.readFileSync(
                path.join(__dirname, 'certificates', 'cert.pem')
            )
        };
        // Create a secure HTTPS server
        const server = https.createServer(options, app);
        // Connect to the database first
        await initializeDatabase();
        // Initialize secure WebSocket notifications
        initializeWebSocket(
            server,
            sessionMiddleware
        );
        // Start the HTTPS server
        server.listen(PORT, HOSTNAME, () => {
            console.log(
                `Server is running at https://${HOSTNAME}:${PORT}`
            );

            console.log(
                `WebSocket is running at wss://${HOSTNAME}:${PORT}/ws`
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