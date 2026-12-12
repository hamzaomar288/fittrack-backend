// Import bcrypt
const bcrypt = require('bcryptjs');

// Import user model functions
const {
    findUserByEmail,
    createUser
} = require('../models/userModel');

// Import security logging
const {
    logSecurityEvent
} = require('../utils/securityLogger');

// REGISTER
const register = async (req, res) => {

    try {

        const { name, email, password } = req.body || {};

        // Validate required fields and types
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }

        // Validate name and email
        if (
            !name.trim() ||
            name.trim().length > 100 ||
            email.length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            return res.status(400).json({
                message: 'Invalid name or email'
            });
        }

        // Validate password length
        if (
            password.length < 12 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Password must have at least 12 characters and at most 72 bytes'
            });
        }

        // Check whether the email exists
        const existingUser = await findUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        // Create the new member
        const userId = await createUser(
            name.trim(),
            email,
            hashedPassword
        );

        // Record successful registration
        logSecurityEvent('INFO', 'REGISTRATION_SUCCESS', {
            userId
        });

        return res.status(201).json({
            message: 'Registration successful',
            user: {
                id: userId,
                name: name.trim(),
                email,
                role: 'user'
            }
        });

    } catch (error) {

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        logSecurityEvent('ERROR', 'REGISTRATION_ERROR', {
            error: error.code || error.name
        });

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// LOGIN
const login = async (req, res) => {

    try {

        const { email, password } = req.body || {};

        // Validate login information
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email ||
            !password
        ) {

            logSecurityEvent('WARN', 'LOGIN_FAILED', {
                reason: 'Invalid input'
            });

            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        // Check bcrypt password limit
        if (
            email.length > 255 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {

            logSecurityEvent('WARN', 'LOGIN_FAILED', {
                reason: 'Invalid credentials'
            });

            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Find the user
        const user = await findUserByEmail(email);

        if (!user) {

            logSecurityEvent('WARN', 'LOGIN_FAILED', {
                reason: 'Invalid credentials'
            });

            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Verify the password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {

            logSecurityEvent('WARN', 'LOGIN_FAILED', {
                reason: 'Invalid credentials'
            });

            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generate a new session ID
        await new Promise((resolve, reject) => {

            req.session.regenerate((error) => {

                if (error) {
                    return reject(error);
                }

                resolve();
            });
        });

        // Store the authenticated user ID
        req.session.userId = user.id;

        // Save the encrypted session
        await new Promise((resolve, reject) => {

            req.session.save((error) => {

                if (error) {
                    return reject(error);
                }

                resolve();
            });
        });

        // Record successful login
        logSecurityEvent('INFO', 'LOGIN_SUCCESS', {
            userId: user.id,
            role: user.role
        });

        return res.status(200).json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        logSecurityEvent('ERROR', 'LOGIN_ERROR', {
            error: error.code || error.name
        });

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// CURRENT USER
const getCurrentUser = (req, res) => {

    return res.status(200).json({
        message: 'Authenticated user',
        user: req.user
    });
};

// LOGOUT
const logout = (req, res) => {

    const userId = req.session.userId;

    // Destroy the stored session
    req.session.destroy((error) => {

        if (error) {

            logSecurityEvent('ERROR', 'LOGOUT_ERROR', {
                userId
            });

            return res.status(500).json({
                message: 'Logout failed'
            });
        }

        // Remove the session cookie
        res.clearCookie('fittrack.sid', {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            path: '/'
        });

        // Record successful logout
        logSecurityEvent('INFO', 'LOGOUT_SUCCESS', {
            userId
        });

        return res.status(200).json({
            message: 'Logout successful'
        });
    });
};

// Export authentication functions
module.exports = {
    register,
    login,
    getCurrentUser,
    logout
};