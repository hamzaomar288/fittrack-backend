// Import bcryptjs for password hashing
const bcrypt = require('bcryptjs');

// Import functions from the user model
const {
    findUserByEmail,
    createUser
} = require('../models/userModel.js');

// Register a new gym member
const register = async (req, res) => {

    try {

        // Get information from the request body
        const { name, email, password } = req.body || {};

        // Check that all fields are valid text
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }

        // Remove unnecessary spaces
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Validate name and email length
        if (cleanName.length > 100 || cleanEmail.length > 255) {
            return res.status(400).json({
                message: 'Name or email is too long'
            });
        }

        // Validate email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                message: 'Invalid email address'
            });
        }

        // Validate password length
        if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                message: 'Password must have at least 8 characters and at most 72 bytes'
            });
        }

        // Check if the email already exists
        const existingUser = await findUserByEmail(cleanEmail);

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }
        // Hash the password before storing it
        const hashedPassword = await bcrypt.hash(password, 12);

        // Save the member using userModel.js
        const userId = await createUser(
            cleanName,
            cleanEmail,
            hashedPassword
        );
        // Return a successful registration response
        return res.status(201).json({
            message: 'Registration successful',
            user: {
                id: userId,
                name: cleanName,
                email: cleanEmail,
                role: 'user'
            }
        });
    } catch (error) {
        // Handle duplicate emails rejected by MySQL
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }
        // Log unexpected errors in the terminal
        console.error('Registration error:', error.code || error.name);

        // Return a general server error
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};
// Export the registration function
module.exports = { register };
// Login an existing gym member
const login = async (req, res) => {
    try {
        // Get email and password from the request
        const { email, password } = req.body || {};

        // Check that both fields are provided
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }
        // Clean the email address
        const cleanEmail = email.trim().toLowerCase();

        // Check input length
        if (
            cleanEmail.length > 255 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Invalid input length'
            });
        }
        // Find the member in the database
        const user = await findUserByEmail(cleanEmail);
        // Check if the member exists
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }
        // Compare the password with the stored hash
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
        //Return successful login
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
        // Log unexpected errors
        console.error('Login error:', error.code || error.name);

        // Return a server error
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};
// Export registration and login functions
module.exports = { register, login };