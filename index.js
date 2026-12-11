// Import the Express package
const express = require('express');
// Import the health router
const healthRoutes = require('./routes/healthRoutes');
// Import the authentication router
const authRoutes = require('./routes/authRoutes');
// Create the Express application
const app = express();
// Allow the application to receive JSON data
app.use(express.json());
// Create the welcome API endpoint
app.get('/', (req, res) => {
    // Return the welcome message
    res.status(200).json({
        message: 'Welcome to FitTrack API'
    });
});
// Connect the health router to the API address
app.use('/api/v1/health', healthRoutes);
// Connect the authentication router to the API address
app.use('/api/v1/auth', authRoutes);
// Export the application to server.js
module.exports = { app };