// Allow only administrators to access protected routes
const requireAdmin = (req, res, next) => {

    // Check if the user is authenticated
    if (!req.user) {
        return res.status(401).json({
            message: 'You are not logged in'
        });
    }

    // Check if the user has the admin role
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Admin access required'
        });
    }

    // Allow the request to continue
    next();

};

// Export the authorization middleware
module.exports = { requireAdmin };