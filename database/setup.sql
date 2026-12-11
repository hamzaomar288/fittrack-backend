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