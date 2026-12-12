-- Create the FitTrack database
CREATE DATABASE IF NOT EXISTS fittrack;

-- Select the FitTrack database
USE fittrack;

-- Display available databases
SHOW DATABASES;

-- Display all tables
SHOW TABLES;

-- Display the users table structure
DESCRIBE users;

-- Display all registered users
SELECT * FROM users;

-- Display the programs table structure
DESCRIBE programs;

-- Display all training programs
SELECT * FROM programs;

-- Create the schedules table
CREATE TABLE IF NOT EXISTS schedules (

    -- Unique ID for each schedule
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- ID of the program from the programs table
    program_id INT NOT NULL,

    -- Date of the training session
    session_date DATE NOT NULL,

    -- Starting time of the session
    start_time TIME NOT NULL,

    -- Maximum number of members
    capacity INT NOT NULL,

    -- Automatically save the creation time
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Prevent zero or negative capacity
    CHECK (capacity > 0),

    -- Connect schedules to the programs table
    FOREIGN KEY (program_id) REFERENCES programs(id)

);

-- Display all database tables
SHOW TABLES;

-- Display the schedules table structure
DESCRIBE schedules;

-- Display all schedules
SELECT * FROM schedules;

-- Select the FitTrack database
USE fittrack;

-- Create the bookings table
CREATE TABLE IF NOT EXISTS bookings (

    -- Unique ID for each booking
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- Connect the booking to a user
    user_id INT NOT NULL,

    -- Connect the booking to a schedule
    schedule_id INT NOT NULL,

    -- Current status of the booking
    status ENUM('pending', 'confirmed', 'cancelled')
    NOT NULL DEFAULT 'pending',

    -- Automatically save the booking creation time
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Connect to the users table
    FOREIGN KEY (user_id) REFERENCES users(id),

    -- Connect to the schedules table
    FOREIGN KEY (schedule_id) REFERENCES schedules(id),

    -- Prevent duplicate bookings
    UNIQUE (user_id, schedule_id)

);

-- Display all tables
SHOW TABLES;

-- Display the bookings table structure
DESCRIBE bookings;

-- Display all bookings
SELECT * FROM bookings;

-- Select the FitTrack database
USE fittrack;

-- Create the workouts table
CREATE TABLE IF NOT EXISTS workouts (

    -- Unique ID for each workout record
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- ID of the member recording the workout
    user_id INT NOT NULL,

    -- Name of the exercise
    exercise_name VARCHAR(100) NOT NULL,

    -- Number of sets
    sets INT,

    -- Number of repetitions per set
    reps INT,

    -- Weight lifted in kilograms
    weight DECIMAL(6,2),

    -- Exercise duration in minutes
    duration INT NOT NULL,

    -- Date of the workout
    workout_date DATE NOT NULL,

    -- Automatically save the creation time
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Validate workout values
    CHECK (sets > 0),
    CHECK (reps > 0),
    CHECK (weight >= 0),
    CHECK (duration > 0),

    -- Connect workouts to the users table
    FOREIGN KEY (user_id) REFERENCES users(id)

);

-- Display all tables
SHOW TABLES;

-- Display the workouts table structure
DESCRIBE workouts;

-- Display all workout records
SELECT * FROM workouts;

USE fittrack;

SELECT * FROM users;

-- Select the FitTrack database
USE fittrack;

-- Promote the test member to administrator
UPDATE users
SET role = 'admin'
WHERE email = 'member@example.com';

-- Display all user roles
SELECT id, name, email, role
FROM users;

-- Select the FitTrack database
USE fittrack;

-- Display all training programs
SELECT * FROM programs;

USE fittrack;

DESCRIBE schedules;

SELECT * FROM schedules;

-- SCHEDULES API TESTING AND VERIFICATION
-- Select the FitTrack database
USE fittrack;

-- Display all remaining schedules
SELECT * FROM schedules;

-- Display schedules with their program names
SELECT
    schedules.id AS schedule_id,
    schedules.program_id,
    programs.name AS program_name,
    schedules.session_date,
    schedules.start_time,
    schedules.capacity
FROM schedules
INNER JOIN programs
ON schedules.program_id = programs.id;

-- Verify that test schedule ID 5 was deleted
SELECT * FROM schedules
WHERE id = 5;

-- Count the remaining schedules
SELECT COUNT(*) AS total_schedules
FROM schedules;

-- Verify administrator and member roles
SELECT id, name, email, role
FROM users;

-- BOOKINGS API
USE fittrack;

-- Display the bookings table structure
DESCRIBE bookings;

-- Display all existing bookings
SELECT * FROM bookings;

-- Verify booking constraints and foreign keys
SHOW CREATE TABLE bookings;

-- BOOKINGS API VERIFICATION
USE fittrack;

-- Display all booking records
SELECT * FROM bookings;

-- Display detailed booking information
SELECT
    b.id,
    u.name AS member_name,
    p.name AS program_name,
    s.session_date,
    s.start_time,
    b.status
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN schedules s ON b.schedule_id = s.id
JOIN programs p ON s.program_id = p.id;

-- Verify session capacity
SELECT
    s.id AS schedule_id,
    p.name AS program_name,
    s.capacity,
    COUNT(b.id) AS occupied_places,
    s.capacity - COUNT(b.id) AS available_places
FROM schedules s
JOIN programs p ON s.program_id = p.id
LEFT JOIN bookings b
    ON s.id = b.schedule_id
    AND b.status IN ('pending', 'confirmed')
GROUP BY s.id, p.name, s.capacity;

-- Verify no duplicate bookings exist
SELECT
    user_id,
    schedule_id,
    COUNT(*) AS total
FROM bookings
GROUP BY user_id, schedule_id
HAVING COUNT(*) > 1;

-- WORKOUTS API TESTING AND VERIFICATION

USE fittrack;

-- Display the workouts table structure
DESCRIBE workouts;

-- Verify constraints and foreign keys
SHOW CREATE TABLE workouts;

-- Display all workout records
SELECT * FROM workouts;

-- Display workouts with member names
SELECT
    w.id,
    u.name AS member_name,
    w.exercise_name,
    w.sets,
    w.reps,
    w.weight,
    w.duration,
    w.workout_date
FROM workouts w
JOIN users u ON w.user_id = u.id
ORDER BY w.id;

-- Calculate workout statistics for each member
SELECT
    user_id,
    COUNT(*) AS total_workouts,
    SUM(duration) AS total_minutes,
    SUM(sets) AS total_sets
FROM workouts
GROUP BY user_id;

-- PROGRESS TRACKING API VERIFICATION

USE fittrack;

-- Calculate overall statistics for user 1
SELECT
    COUNT(*) AS total_workouts,
    COALESCE(SUM(duration), 0) AS total_minutes,
    COALESCE(SUM(sets), 0) AS total_sets,
    COALESCE(SUM(sets * reps), 0) AS total_reps,
    COALESCE(SUM(sets * reps * weight), 0)
        AS total_volume,
    COUNT(DISTINCT exercise_name) AS total_exercises,
    COUNT(DISTINCT workout_date) AS training_days
FROM workouts
WHERE user_id = 1;

-- Calculate statistics for each exercise
SELECT
    exercise_name,
    COUNT(*) AS total_workouts,
    MAX(weight) AS max_weight,
    MIN(weight) AS min_weight,
    ROUND(AVG(weight), 2) AS average_weight,
    SUM(duration) AS total_minutes
FROM workouts
WHERE user_id = 1
GROUP BY exercise_name;

-- Display daily exercise history
SELECT
    workout_date,
    exercise_name,
    COUNT(*) AS total_workouts,
    MAX(weight) AS max_weight,
    SUM(duration) AS total_minutes
FROM workouts
WHERE user_id = 1
GROUP BY workout_date, exercise_name
ORDER BY workout_date ASC;

-- PROGRESS TRACKING USER PRIVACY VERIFICATION

USE fittrack;

-- Compare workout statistics for all users
SELECT
    u.id AS user_id,
    u.name,
    u.role,
    COUNT(w.id) AS total_workouts,
    COALESCE(SUM(w.duration), 0) AS total_minutes,
    COALESCE(SUM(w.sets), 0) AS total_sets,
    COALESCE(SUM(w.sets * w.reps), 0) AS total_reps,
    COALESCE(SUM(w.sets * w.reps * w.weight), 0)
        AS total_volume
FROM users u
LEFT JOIN workouts w
    ON u.id = w.user_id
GROUP BY u.id, u.name, u.role
ORDER BY u.id;



-- ADMIN DASHBOARD API VERIFICATION

USE fittrack;

-- Verify overall gym statistics
SELECT
    (SELECT COUNT(*) FROM users)
        AS total_users,

    (SELECT COUNT(*) FROM users
        WHERE role = 'user')
        AS total_members,

    (SELECT COUNT(*) FROM users
        WHERE role = 'admin')
        AS total_admins,

    (SELECT COUNT(*) FROM programs)
        AS total_programs,

    (SELECT COUNT(*) FROM schedules)
        AS total_schedules,

    (SELECT COUNT(*) FROM bookings)
        AS total_bookings,

    (SELECT COUNT(*) FROM workouts)
        AS total_workouts,

    (SELECT COALESCE(SUM(duration), 0)
        FROM workouts)
        AS total_training_minutes;

-- Verify booking status statistics
SELECT
    status,
    COUNT(*) AS total
FROM bookings
GROUP BY status;

-- Verify registered users without password hashes
SELECT
    id,
    name,
    email,
    role,
    created_at
FROM users
ORDER BY id;


-- ADMIN DASHBOARD ADDITIONAL VERIFICATION

USE fittrack;

-- Verify all booking status totals
SELECT
    COUNT(*) AS total_bookings,
    COUNT(CASE WHEN status = 'pending'
        THEN 1 END) AS pending_bookings,
    COUNT(CASE WHEN status = 'confirmed'
        THEN 1 END) AS confirmed_bookings,
    COUNT(CASE WHEN status = 'cancelled'
        THEN 1 END) AS cancelled_bookings
FROM bookings;

-- Verify booking statistics for each program
SELECT
    p.id AS program_id,
    p.name AS program_name,
    COUNT(b.id) AS total_bookings,
    COUNT(CASE WHEN b.status = 'pending'
        THEN 1 END) AS pending_bookings,
    COUNT(CASE WHEN b.status = 'confirmed'
        THEN 1 END) AS confirmed_bookings,
    COUNT(CASE WHEN b.status = 'cancelled'
        THEN 1 END) AS cancelled_bookings
FROM programs p
LEFT JOIN schedules s
    ON p.id = s.program_id
LEFT JOIN bookings b
    ON s.id = b.schedule_id
GROUP BY p.id, p.name
ORDER BY p.id;

-- Verify session capacity statistics
SELECT
    s.id AS schedule_id,
    p.name AS program_name,
    s.session_date,
    s.start_time,
    s.capacity,
    COUNT(b.id) AS occupied_places,
    s.capacity - COUNT(b.id) AS available_places
FROM schedules s
JOIN programs p
    ON s.program_id = p.id
LEFT JOIN bookings b
    ON s.id = b.schedule_id
    AND b.status IN ('pending', 'confirmed')
GROUP BY
    s.id,
    p.name,
    s.session_date,
    s.start_time,
    s.capacity
ORDER BY s.id;