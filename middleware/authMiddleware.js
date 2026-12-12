// Import the user model
const { findUserById } = require('../models/userModel');

// Import security logging
const { logSecurityEvent } = require('../utils/securityLogger');

// Check whether the user is authenticated
const requireAuth = async (req, res, next) => {

    try {

        // Check whether the user has a valid session
        if (!req.session || !req.session.userId) {

            logSecurityEvent('WARN', 'ACCESS_DENIED', {
                reason: 'Authentication required',
                method: req.method,
                path: req.baseUrl + req.path
            });

            return res.status(401).json({
                message: 'You are not logged in'
            });
        }

        // Find the user in the database
        const user = await findUserById(
            req.session.userId
        );

        // Reject invalid sessions
        if (!user) {

            logSecurityEvent('WARN', 'INVALID_SESSION', {
                reason: 'User not found'
            });

            return res.status(401).json({
                message: 'Invalid session'
            });
        }

        // Attach safe user information
        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // Continue to the next middleware
        next();

    } catch (error) {

        logSecurityEvent('ERROR', 'AUTHENTICATION_ERROR', {
            error: error.code || error.name
        });

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Export authentication middleware
module.exports = { requireAuth };