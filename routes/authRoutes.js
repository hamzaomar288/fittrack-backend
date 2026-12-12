// Import Express
const express = require('express');
// Import authentication controller functions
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
// Import authorization middleware
const {
    requireAdmin
} = require('../middleware/roleMiddleware');
// Create the Express router
const router = express.Router();
// Register a new user
router.post('/register', register);
// Login an existing user
router.post('/login', login);
// Get the currently authenticated user
router.get('/me', requireAuth, getCurrentUser);
// Logout the current user
router.post('/logout', logout);
// Test administrator permissions
router.get('/admin-test', requireAuth, requireAdmin, (req, res) => {
    // Return successful administrator access
    return res.status(200).json({
        message: 'Admin access granted'
    });
});
// Export the authentication router
module.exports = router;