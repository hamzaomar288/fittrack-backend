// Import the Express package
const express = require('express');
// Import the session package
const session = require('express-session');
// Import the health router
const healthRoutes = require('./routes/healthRoutes');
// Import the authentication router
const authRoutes = require('./routes/authRoutes');
// Import the training programs router
const programRoutes = require('./routes/programRoutes');
// Import the schedule router
const scheduleRoutes = require('./routes/scheduleRoutes');
// Create the Express application
const app = express();
// Allow the application to receive JSON data
app.use(express.json());
// Check that the session secret exists
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}
// Configure sessions
app.use(session({
    // Name of the session cookie
    name: 'fittrack.sid',
    // Secret used to sign the session cookie
    secret: process.env.SESSION_SECRET,
    // Do not save unchanged sessions unnecessarily
    resave: false,
    // Do not save empty sessions
    saveUninitialized: false,
    // Configure cookie security
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000
    }
}));
// Create the welcome API endpoint
app.get('/', (req, res) => {
    // Return the welcome message
    res.status(200).json({
        message: 'Welcome to FitTrack API'
    });
});
// Connect the health router
app.use('/api/v1/health', healthRoutes);
// Connect the authentication router
app.use('/api/v1/auth', authRoutes);
// Connect the training programs router
app.use('/api/v1/programs', programRoutes);
// Connect the schedule router
app.use('/api/v1/schedules', scheduleRoutes);
// Export the application to server.js
module.exports = { app };