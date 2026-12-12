const adminModel = require('../models/adminModel');

// GET: Overall gym statistics
async function getDashboard(req, res) {
    try {
        const dashboard = await adminModel.getDashboard();

        return res.status(200).json(dashboard);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// GET: Registered users
async function getMembers(req, res) {
    try {
        const members = await adminModel.getMembers();

        return res.status(200).json(members);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// GET: Booking statistics
async function getBookingStatistics(req, res) {
    try {
        const statistics =
            await adminModel.getBookingStatistics();

        return res.status(200).json(statistics);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// GET: Session capacity statistics
async function getSessionStatistics(req, res) {
    try {
        const statistics =
            await adminModel.getSessionStatistics();

        return res.status(200).json(statistics);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Export controller functions
module.exports = {
    getDashboard,
    getMembers,
    getBookingStatistics,
    getSessionStatistics
};