const express = require('express');

const workoutController = require(
    '../controllers/workoutController'
);

const { requireAuth } = require(
    '../middleware/authMiddleware'
);

const router = express.Router();

// All workout routes require authentication
router.use(requireAuth);

// Create workout
router.post('/', workoutController.createWorkout);

// View personal workouts
router.get('/', workoutController.getMyWorkouts);

// View one workout
router.get('/:id', workoutController.getWorkoutById);

// Update workout
router.put('/:id', workoutController.updateWorkout);

// Delete workout
router.delete('/:id', workoutController.deleteWorkout);

// Export routes
module.exports = router;