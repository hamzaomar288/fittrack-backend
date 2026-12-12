// Password needs upper, lower, number and symbol
const validatePassword = (password) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password);

// Phone is optional
const validatePhone = (phone) =>
    !phone || (typeof phone === 'string' && /^\+?\d{7,15}$/.test(phone));

module.exports = { validatePassword, validatePhone };