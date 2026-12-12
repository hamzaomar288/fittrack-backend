// Import the user model function
const { findUserById } = require('../models/userModel');

// Import the security logger
const { logSecurityEvent } = require('../utils/securityLogger');

// Check whether the user is authenticated
const requireAuth = async (req, res, next) => {
    try {

        // Check whether a session exists
        if (!req.session || !req.session.userId) {

            // Record unauthorized access
            logSecurityEvent('WARN', 'ACCESS_DENIED', {
                reason: 'Authentication required',
                method: req.method,
                path: req.baseUrl + req.path
            });

            return res.status(401).json({
                message: 'You are not logged in'
            });
        }

        // Find the logged-in user in the database
        const user = await findUserById(
            req.session.userId
        );

        // Check whether the user still exists
        if (!user) {

            // Record invalid session
            logSecurityEvent('WARN', 'INVALID_SESSION', {
                reason: 'User not found'
            });

            return res.status(401).json({
                message: 'Invalid session'
            });
        }

        // Attach safe user information to the request
        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // Continue to the next function
        next();

    } catch (error) {

        // Record authentication errors
        logSecurityEvent('ERROR', 'AUTHENTICATION_ERROR', {
            error: error.code || error.name
        });

        // Return a server error
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Export the middleware function
module.exports = { requireAuth };