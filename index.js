// Import required modules
const express = require('express');
const path = require('path');
const session = require('express-session');
const SqlSessionStore = require('./utils/sessionStore');

// Import API routes
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const programRoutes = require('./routes/programRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const progressRoutes = require('./routes/progressRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Create the Express application
const app = express();

// Enable JSON requests
app.use(express.json());

// Check session secret
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}

// Configure secure sessions
const sessionMiddleware = session({
    name: 'fittrack.sid',
    store: new SqlSessionStore(),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000
    }
});

// Protect against cross-origin requests
app.use((req, res, next) => {

    const origin = req.get('origin');

    const allowedOrigin =
        process.env.WS_ALLOWED_ORIGIN ||
        'https://127.0.0.1:3000';

    if (
        !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
        origin &&
        origin !== allowedOrigin
    ) {
        return res.status(403).json({
            message: 'Origin not allowed'
        });
    }

    next();
});

// Enable session authentication
app.use(sessionMiddleware);

// Serve frontend files
app.use(
    '/app',
    express.static(path.join(__dirname, 'public'))
);

// Save user preferences in cookies
app.post('/api/v1/preferences', (req, res) => {

    const { theme, section } = req.body || {};

    const validSections = [
        'home',
        'programs',
        'schedules',
        'bookings',
        'workouts',
        'progress',
        'admin'
    ];

    if (
        !['light', 'dark'].includes(theme) ||
        !validSections.includes(section)
    ) {
        return res.status(400).json({
            message: 'Invalid preference'
        });
    }

    const options = {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000
    };

    res.cookie('fittrack.theme', theme, options);
    res.cookie('fittrack.section', section, options);

    res.json({
        theme,
        section
    });
});

// Retrieve the saved theme
app.get('/api/v1/preferences', (req, res) => {

    const cookies = req.headers.cookie || '';

    const theme =
        /(?:^|; )fittrack\.theme=light(?:;|$)/
        .test(cookies)
            ? 'light'
            : 'dark';

    res.json({ theme });
});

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

// Export application and session middleware
module.exports = {
    app,
    sessionMiddleware
};