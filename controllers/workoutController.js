const workoutModel = require('../models/workoutModel');

// Check that an ID is a positive integer
function validId(id) {
    return Number.isInteger(id) && id > 0;
}

// Validate workout information
function validateWorkout(data) {
    if (
        typeof data.exercise_name !== 'string' ||
        data.exercise_name.trim().length === 0 ||
        data.exercise_name.trim().length > 100
    ) {
        return 'Exercise name must contain 1 to 100 characters';
    }

    if (
        data.sets != null &&
        (!Number.isInteger(data.sets) || data.sets <= 0)
    ) {
        return 'Sets must be a positive integer';
    }

    if (
        data.reps != null &&
        (!Number.isInteger(data.reps) || data.reps <= 0)
    ) {
        return 'Reps must be a positive integer';
    }

    if (
        data.weight != null &&
        (
            typeof data.weight !== 'number' ||
            !Number.isFinite(data.weight) ||
            data.weight < 0 ||
            data.weight > 9999.99
        )
    ) {
        return 'Weight must be between 0 and 9999.99';
    }

    if (
        !Number.isInteger(data.duration) ||
        data.duration <= 0
    ) {
        return 'Duration must be a positive integer';
    }

    if (
        typeof data.workout_date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.workout_date)
    ) {
        return 'Workout date must use YYYY-MM-DD format';
    }

    const date = new Date(
        data.workout_date + 'T00:00:00Z'
    );

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== data.workout_date
    ) {
        return 'Workout date is invalid';
    }

    return null;
}

// Prepare validated workout data
function prepareWorkout(data) {
    return {
        exercise_name: data.exercise_name.trim(),
        sets: data.sets ?? null,
        reps: data.reps ?? null,
        weight: data.weight ?? null,
        duration: data.duration,
        workout_date: data.workout_date
    };
}

// POST: Create workout
async function createWorkout(req, res) {
    try {
        const data = req.body || {};
        const error = validateWorkout(data);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const workout = await workoutModel.createWorkout(
            req.user.id,
            prepareWorkout(data)
        );

        return res.status(201).json({
            message: 'Workout created successfully',
            workout
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// GET: View personal workouts
async function getMyWorkouts(req, res) {
    try {
        const workouts = await workoutModel.getWorkoutsByUser(
            req.user.id
        );

        return res.status(200).json(workouts);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// GET: View one workout
async function getWorkoutById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!validId(id)) {
            return res.status(400).json({
                message: 'Invalid workout ID'
            });
        }

        const workout = await workoutModel.getWorkoutById(
            id,
            req.user.id
        );

        if (!workout) {
            return res.status(404).json({
                message: 'Workout not found'
            });
        }

        return res.status(200).json(workout);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// PUT: Update a workout
async function updateWorkout(req, res) {
    try {
        const id = Number(req.params.id);
        const data = req.body || {};

        if (!validId(id)) {
            return res.status(400).json({
                message: 'Invalid workout ID'
            });
        }

        const error = validateWorkout(data);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const workout = await workoutModel.updateWorkout(
            id,
            req.user.id,
            prepareWorkout(data)
        );

        if (!workout) {
            return res.status(404).json({
                message: 'Workout not found'
            });
        }

        return res.status(200).json({
            message: 'Workout updated successfully',
            workout
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// DELETE: Delete a workout
async function deleteWorkout(req, res) {
    try {
        const id = Number(req.params.id);

        if (!validId(id)) {
            return res.status(400).json({
                message: 'Invalid workout ID'
            });
        }

        const deleted = await workoutModel.deleteWorkout(
            id,
            req.user.id
        );

        if (!deleted) {
            return res.status(404).json({
                message: 'Workout not found'
            });
        }

        return res.status(200).json({
            message: 'Workout deleted successfully'
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
}

// Export controller functions
module.exports = {
    createWorkout,
    getMyWorkouts,
    getWorkoutById,
    updateWorkout,
    deleteWorkout
};