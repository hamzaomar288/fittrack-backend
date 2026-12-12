// Import the schedule model
const scheduleModel = require('../models/scheduleModel');

// Validate schedule information
const isValidSchedule = (data) => {
    const {
        program_id,
        session_date,
        start_time,
        capacity
    } = data;

    // Validate the date format
    if (typeof session_date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(session_date)) {
        return false;
    }

    // Check that the date actually exists
    const date = new Date(session_date + 'T00:00:00Z');

    if (Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== session_date) {
        return false;
    }

    // Validate the remaining information
    return (
        Number.isInteger(program_id) &&
        program_id > 0 &&
        typeof start_time === 'string' &&
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(start_time) &&
        Number.isInteger(capacity) &&
        capacity > 0
    );
};

// Retrieve all schedules
const getAllSchedules = async (req, res) => {
    try {
        const schedules = await scheduleModel.getAllSchedules();

        res.status(200).json({
            message: 'Schedules retrieved successfully',
            schedules
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error'
        });
    }
};

// Retrieve one schedule
const getScheduleById = async (req, res) => {
    try {
        const schedule = await scheduleModel.getScheduleById(
            req.params.id
        );

        if (!schedule) {
            return res.status(404).json({
                message: 'Schedule not found'
            });
        }

        res.status(200).json({
            message: 'Schedule retrieved successfully',
            schedule
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error'
        });
    }
};

// Create a new schedule
const createSchedule = async (req, res) => {
    try {
        if (!isValidSchedule(req.body || {})) {
            return res.status(400).json({
                message: 'Invalid schedule information'
            });
        }

        const {
            program_id,
            session_date,
            start_time,
            capacity
        } = req.body;

        const schedule = await scheduleModel.createSchedule(
            program_id,
            session_date,
            start_time,
            capacity
        );

        res.status(201).json({
            message: 'Schedule created successfully',
            schedule
        });

    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Program does not exist'
            });
        }

        res.status(500).json({
            message: 'Server error'
        });
    }
};

// Update a schedule
const updateSchedule = async (req, res) => {
    try {
        if (!isValidSchedule(req.body || {})) {
            return res.status(400).json({
                message: 'Invalid schedule information'
            });
        }

        const {
            program_id,
            session_date,
            start_time,
            capacity
        } = req.body;

        const schedule = await scheduleModel.updateSchedule(
            req.params.id,
            program_id,
            session_date,
            start_time,
            capacity
        );

        if (!schedule) {
            return res.status(404).json({
                message: 'Schedule not found'
            });
        }

        res.status(200).json({
            message: 'Schedule updated successfully',
            schedule
        });

    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                message: 'Program does not exist'
            });
        }

        res.status(500).json({
            message: 'Server error'
        });
    }
};

// Delete a schedule
const deleteSchedule = async (req, res) => {
    try {
        const deleted = await scheduleModel.deleteSchedule(
            req.params.id
        );

        if (deleted === 0) {
            return res.status(404).json({
                message: 'Schedule not found'
            });
        }

        res.status(200).json({
            message: 'Schedule deleted successfully'
        });

    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                message: 'Schedule is connected to existing records'
            });
        }

        res.status(500).json({
            message: 'Server error'
        });
    }
};

// Export all controller functions
module.exports = {
    getAllSchedules,
    getScheduleById,
    createSchedule,
    updateSchedule,
    deleteSchedule
};