const jwt = require('jsonwebtoken');

const cookieOptions = { httpOnly: true, secure: true, sameSite: 'lax' };

const signToken = (user) =>
    jwt.sign(
        { id: user.id, role: user.role, version: user.token_version },
        process.env.JWT_SECRET,
        { expiresIn: '1h', algorithm: 'HS256' }
    );

module.exports = { signToken, cookieOptions };