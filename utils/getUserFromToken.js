const jwt = require('jsonwebtoken');
const { findUserById } = require('../models/userModel');

const getUserFromToken = async (token) => {
    if (!token) return null;
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
        return null;
    }
    const user = await findUserById(decoded.id);
    if (!user || user.token_version !== decoded.version) return null;
    return user;
};

module.exports = getUserFromToken;