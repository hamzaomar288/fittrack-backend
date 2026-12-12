// Import program database functions
const programModel = require('../models/programModel');

// Check whether a program ID is valid
const isValidId = (id) => {
    return Number.isSafeInteger(Number(id)) && Number(id) > 0;
};

// Check whether program information is valid
const isValidProgram = (name, description, duration) => {
    return (
        typeof name === 'string' &&
        name.trim().length > 0 &&
        name.trim().length <= 100 &&
        typeof description === 'string' &&
        description.trim().length > 0 &&
        Number.isInteger(duration) &&
        duration > 0 &&
        duration <= 2147483647
    );
};

// Get all training programs
const getAllPrograms = async (req, res) => {
    try {
        const programs = await programModel.getAllPrograms();

        return res.status(200).json({
            message: 'Programs retrieved successfully',
            programs: programs
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Get one training program
const getProgramById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate the program ID
        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid program ID'
            });
        }

        const program = await programModel.getProgramById(id);

        // Check whether the program exists
        if (!program) {
            return res.status(404).json({
                message: 'Program not found'
            });
        }

        return res.status(200).json({
            message: 'Program retrieved successfully',
            program: program
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Create a new training program
const createProgram = async (req, res) => {
    try {
        const { name, description, duration } = req.body;

        // Validate the submitted information
        if (!isValidProgram(name, description, duration)) {
            return res.status(400).json({
                message: 'Valid name, description and duration are required'
            });
        }

        const id = await programModel.createProgram(
            name.trim(),
            description.trim(),
            duration
        );

        const program = await programModel.getProgramById(id);

        return res.status(201).json({
            message: 'Program created successfully',
            program: program
        });
    } catch (error) {
        // Prevent duplicate program names
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Program name already exists'
            });
        }

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Update an existing training program
const updateProgram = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, duration } = req.body;

        // Validate the program ID
        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid program ID'
            });
        }

        // Validate the submitted information
        if (!isValidProgram(name, description, duration)) {
            return res.status(400).json({
                message: 'Valid name, description and duration are required'
            });
        }

        // Check whether the program exists
        const existingProgram = await programModel.getProgramById(id);

        if (!existingProgram) {
            return res.status(404).json({
                message: 'Program not found'
            });
        }

        await programModel.updateProgram(
            id,
            name.trim(),
            description.trim(),
            duration
        );

        const program = await programModel.getProgramById(id);

        return res.status(200).json({
            message: 'Program updated successfully',
            program: program
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Program name already exists'
            });
        }

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Delete an existing training program
const deleteProgram = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate the program ID
        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid program ID'
            });
        }

        const affectedRows = await programModel.deleteProgram(id);

        // Check whether a program was deleted
        if (affectedRows === 0) {
            return res.status(404).json({
                message: 'Program not found'
            });
        }

        return res.status(200).json({
            message: 'Program deleted successfully'
        });
    } catch (error) {
        // Prevent deleting programs linked to other records
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                message: 'Cannot delete a program linked to existing records'
            });
        }

        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Export the controller functions
module.exports = {
    getAllPrograms,
    getProgramById,
    createProgram,
    updateProgram,
    deleteProgram
};