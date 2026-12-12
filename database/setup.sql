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

