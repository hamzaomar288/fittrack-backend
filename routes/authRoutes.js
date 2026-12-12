// Import Express
const express = require('express');

// Import authentication functions
const {
    register,
    login,
    getCurrentUser,
    logout
} = require('../controllers/authController');

// Import authentication middleware
const {
    requireAuth
} = require('../middleware/authMiddleware');

// Import administrator middleware
const {
    requireAdmin
} = require('../middleware/roleMiddleware');

// Create the router
const router = express.Router();

// Register a member
router.post('/register', register);

// Login
router.post('/login', login);

// Retrieve authenticated user
router.get('/me', requireAuth, getCurrentUser);

// Logout
router.post('/logout', requireAuth, logout);

// Verify administrator permissions
router.get(
    '/admin-test',
    requireAuth,
    requireAdmin,
    (req, res) => {

        return res.status(200).json({
            message: 'Admin access granted'
        });
    }
);

// Export router
module.exports = router;