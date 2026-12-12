-- FITTRACK DATABASE SETUP

CREATE DATABASE IF NOT EXISTS fittrack;

USE fittrack;

-- 1. Users table

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- 2. Training programs table

CREATE TABLE IF NOT EXISTS programs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    duration INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (duration > 0)
) ENGINE=InnoDB;


-- 3. Training schedules table

CREATE TABLE IF NOT EXISTS schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    program_id INT NOT NULL,
    session_date DATE NOT NULL,
    start_time TIME NOT NULL,
    capacity INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (capacity > 0),
    FOREIGN KEY (program_id) REFERENCES programs(id)
) ENGINE=InnoDB;


-- 4. Bookings table

CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    schedule_id INT NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled')
        NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (schedule_id) REFERENCES schedules(id),
    UNIQUE (user_id, schedule_id)
) ENGINE=InnoDB;


-- 5. Workouts table

CREATE TABLE IF NOT EXISTS workouts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    exercise_name VARCHAR(100) NOT NULL,
    sets INT,
    reps INT,
    weight DECIMAL(6,2),
    duration INT NOT NULL,
    workout_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (sets > 0),
    CHECK (reps > 0),
    CHECK (weight >= 0),
    CHECK (duration > 0),
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;


-- 6. Encrypted sessions table

CREATE TABLE IF NOT EXISTS sessions (
    sid_hash CHAR(64) PRIMARY KEY,
    payload TEXT NOT NULL,
    expires_at BIGINT NOT NULL,
    INDEX (expires_at)
) ENGINE=InnoDB;


-- Verify database creation

SHOW TABLES;