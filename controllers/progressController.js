const progressModel = require('../models/progressModel');

// GET: Overall workout statistics
async function getSummary(req, res) {
    try {
        const summary = await progressModel.getSummary(
            req.user.id
        );

        return res.status(200).json(summary);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// GET: Statistics for each exercise
async function getExerciseProgress(req, res) {
    try {
        const exercises =
            await progressModel.getExerciseProgress(
                req.user.id
            );

        return res.status(200).json(exercises);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// GET: Workout history
async function getHistory(req, res) {
    try {
        const history = await progressModel.getHistory(
            req.user.id
        );

        return res.status(200).json(history);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Export controller functions
module.exports = {
    getSummary,
    getExerciseProgress,
    getHistory
};