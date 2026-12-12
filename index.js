const express = require('express');
const session = require('express-session');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const programRoutes = require('./routes/programRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const progressRoutes = require('./routes/progressRoutes');
const adminRoutes = require('./routes/adminRoutes');
const app = express();
// Enable JSON requests
app.use(express.json());
// Check session secret
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}
// Configure shared session authentication
const sessionMiddleware = session({
    name: 'fittrack.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000
    }
});
// Enable session authentication for HTTP
app.use(sessionMiddleware);
// Welcome endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to FitTrack API'
    });
});
// Connect API routes
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/programs', programRoutes);
app.use('/api/v1/schedules', scheduleRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/workouts', workoutRoutes);
app.use('/api/v1/progress', progressRoutes);
app.use('/api/v1/admin', adminRoutes);
// Export the app and shared session middleware
module.exports = { app, sessionMiddleware };