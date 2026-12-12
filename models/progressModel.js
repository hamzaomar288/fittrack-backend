const { pool } = require('../db');

// Get overall workout statistics
async function getSummary(userId) {
    const [rows] = await pool.execute(
        `SELECT
            COUNT(*) AS total_workouts,
            COALESCE(SUM(duration), 0) AS total_minutes,
            COALESCE(SUM(sets), 0) AS total_sets,
            COALESCE(SUM(sets * reps), 0) AS total_reps,
            COALESCE(SUM(sets * reps * weight), 0)
                AS total_volume,
            COUNT(DISTINCT exercise_name)
                AS total_exercises,
            COUNT(DISTINCT workout_date)
                AS training_days
        FROM workouts
        WHERE user_id = ?`,
        [userId]
    );

    return rows[0];
}

// Get statistics for each exercise
async function getExerciseProgress(userId) {
    const [rows] = await pool.execute(
        `SELECT
            exercise_name,
            COUNT(*) AS total_workouts,
            SUM(duration) AS total_minutes,
            COALESCE(SUM(sets), 0) AS total_sets,
            COALESCE(SUM(sets * reps), 0) AS total_reps,
            MAX(weight) AS max_weight,
            MIN(weight) AS min_weight,
            ROUND(AVG(weight), 2) AS average_weight,
            COALESCE(SUM(sets * reps * weight), 0)
                AS total_volume
        FROM workouts
        WHERE user_id = ?
        GROUP BY exercise_name
        ORDER BY exercise_name ASC`,
        [userId]
    );

    return rows;
}

// Get workout history over time
async function getHistory(userId) {
    const [rows] = await pool.execute(
        `SELECT
            workout_date,
            exercise_name,
            COUNT(*) AS total_workouts,
            SUM(duration) AS total_minutes,
            MAX(weight) AS max_weight,
            COALESCE(SUM(sets * reps * weight), 0)
                AS total_volume
        FROM workouts
        WHERE user_id = ?
        GROUP BY workout_date, exercise_name
        ORDER BY workout_date ASC, exercise_name ASC`,
        [userId]
    );

    return rows;
}

// Export model functions
module.exports = {
    getSummary,
    getExerciseProgress,
    getHistory
};