const { rateLimit } = require('express-rate-limit');

// 5 login tries per minute
const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    message: { message: 'Too many attempts. Try again later.' }
});

module.exports = { loginLimiter };