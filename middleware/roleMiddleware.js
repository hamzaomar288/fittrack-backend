// Import the security logger
const { logSecurityEvent } = require('../utils/securityLogger');

// Allow only administrators to access protected routes
const requireAdmin = (req, res, next) => {

    // Check if the user is authenticated
    if (!req.user) {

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

    // Check if the user has the admin role
    if (req.user.role !== 'admin') {

        // Record forbidden access
        logSecurityEvent('WARN', 'FORBIDDEN_ACCESS', {
            userId: req.user.id,
            role: req.user.role,
            method: req.method,
            path: req.baseUrl + req.path,
            reason: 'Admin access required'
        });

        return res.status(403).json({
            message: 'Admin access required'
        });
    }

    // Allow the request to continue
    next();

};

// Export the authorization middleware
module.exports = { requireAdmin };