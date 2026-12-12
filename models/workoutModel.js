const { pool } = require('../db');

// Create a new workout
async function createWorkout(userId, workout) {
    const [result] = await pool.execute(
        `INSERT INTO workouts
        (user_id, exercise_name, sets, reps, weight, duration, workout_date)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            userId,
            workout.exercise_name,
            workout.sets,
            workout.reps,
            workout.weight,
            workout.duration,
            workout.workout_date
        ]
    );

    return getWorkoutById(result.insertId, userId);
}

// Get all workouts belonging to one user
async function getWorkoutsByUser(userId) {
    const [rows] = await pool.execute(
        `SELECT * FROM workouts
        WHERE user_id = ?
        ORDER BY workout_date DESC, id DESC`,
        [userId]
    );

    return rows;
}

// Get one workout belonging to the user
async function getWorkoutById(id, userId) {
    const [rows] = await pool.execute(
        `SELECT * FROM workouts
        WHERE id = ? AND user_id = ?`,
        [id, userId]
    );

    return rows[0];
}

// Update a workout
async function updateWorkout(id, userId, workout) {
    await pool.execute(
        `UPDATE workouts
        SET exercise_name = ?,
            sets = ?,
            reps = ?,
            weight = ?,
            duration = ?,
            workout_date = ?
        WHERE id = ? AND user_id = ?`,
        [
            workout.exercise_name,
            workout.sets,
            workout.reps,
            workout.weight,
            workout.duration,
            workout.workout_date,
            id,
            userId
        ]
    );

    return getWorkoutById(id, userId);
}

// Delete a workout
async function deleteWorkout(id, userId) {
    const [result] = await pool.execute(
        `DELETE FROM workouts
        WHERE id = ? AND user_id = ?`,
        [id, userId]
    );

    return result.affectedRows > 0;
}

// Export functions to the controller
module.exports = {
    createWorkout,
    getWorkoutsByUser,
    getWorkoutById,
    updateWorkout,
    deleteWorkout
};