// Create the Express application
const express = require('express');
// Create the Express application
const app = express();
// Allow the server to receive JSON data
app.use(express.json());
// Create the first GET endpoint
app.get('/', (req, res) => {
    // Send a successful response
    res.status(200).json({
        message: 'Welcome to FitTrack API'
    });
});
// Export app to use it inside server.js
module.exports = { app };