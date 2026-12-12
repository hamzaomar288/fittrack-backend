// Import bcrypt for password hashing and verification
const bcrypt = require('bcryptjs');
// Import functions from the user model
const {
    findUserByEmail,
    createUser,
    findUserById
} = require('../models/userModel.js');
//  REGISTER 
const register = async (req, res) => {

    try {
        // Get registration information
        const { name, email, password } = req.body || {};
        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }
        // Check input types
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid input'
            });
        }
        // Check password length
        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Password must have at least 8 characters and at most 72 bytes'
            });
        }
        // Check if the email already exists
        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }
        // Hash the password using bcrypt
        const hashedPassword = await bcrypt.hash(password, 12);
        // Create the new member
        const userId = await createUser(
            name,
            email,
            hashedPassword
        );
        // Return successful registration
        return res.status(201).json({
            message: 'Registration successful',
            user: {
                id: userId,
                name: name,
                email: email,
                role: 'user'
            }
        });
    } catch (error) {
        // Handle duplicate email errors
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }
        // Display the error in the terminal
        console.error('Registration error:', error.code || error.name);
        // Return server error
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};
//  LOGIN 
const login = async (req, res) => {
    try {
        // Get login information
        const { email, password } = req.body || {};
        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }
        // Check input types
        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid input'
            });
        }
        // Reject passwords exceeding bcrypt's limit
        if (Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }
        // Find the member by email
        const user = await findUserByEmail(email);
        // Check whether the member exists
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }
        // Compare password with the stored hash
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );
        // Reject incorrect passwords
        if (!isPasswordCorrect) {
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
        // Store the member's ID in the session
        req.session.userId = user.id;
        // Save the session
        await new Promise((resolve, reject) => {
            req.session.save((error) => {
                if (error) {
                    return reject(error);
                }
                resolve();
            });
        });
        // Return successful login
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
        // Display the error in the terminal
        console.error('Login error:', error.code || error.name);
        // Return server error
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};
//  CURRENT USER 
const getCurrentUser = async (req, res) => {
    try {
        // Check whether the member is logged in
        if (!req.session.userId) {
            return res.status(401).json({
                message: 'You are not logged in'
            });
        }
        // Find the member using the stored ID
        const user = await findUserById(
            req.session.userId
        );
        // Check whether the account still exists
        if (!user) {
            return res.status(401).json({
                message: 'Invalid session'
            });
        }
        // Return the authenticated member
        return res.status(200).json({
            message: 'Authenticated user',
            user: user
        });
    } catch (error) {
        // Display the error in the terminal
        console.error('Session error:', error.code || error.name);

        // Return server error
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// LOGOUT 

const logout = (req, res) => {

    // Destroy the session on the server
    req.session.destroy((error) => {
        // Check whether session destruction failed
        if (error) {
            return res.status(500).json({
                message: 'Logout failed'
            });
        }
        // Remove the session cookie
        res.clearCookie('fittrack.sid');
        // Return successful logout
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