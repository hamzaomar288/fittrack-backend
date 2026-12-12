-- FITTRACK DATABASE VERIFICATION

USE fittrack;


-- Display all tables

SHOW TABLES;


-- Display table structures

DESCRIBE users;
DESCRIBE programs;
DESCRIBE schedules;
DESCRIBE bookings;
DESCRIBE workouts;
DESCRIBE sessions;


-- Display users without passwords

SELECT id, name, email, role, created_at
FROM users;


-- Display training programs

SELECT * FROM programs;


-- Display training schedules

SELECT
    s.id,
    p.name AS program_name,
    s.session_date,
    s.start_time,
    s.capacity
FROM schedules s
JOIN programs p ON s.program_id = p.id;


-- Display bookings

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


-- Display workout records

SELECT * FROM workouts;


-- Verify password hashing

SELECT
    id,
    role,
    CHAR_LENGTH(password) AS password_length,
    LEFT(password, 4) AS hash_prefix
FROM users;


-- Verify booking capacity

SELECT
    s.id AS schedule_id,
    s.capacity,
    COUNT(b.id) AS occupied_places,
    s.capacity - COUNT(b.id) AS available_places
FROM schedules s
LEFT JOIN bookings b
    ON s.id = b.schedule_id
    AND b.status IN ('pending', 'confirmed')
GROUP BY s.id, s.capacity;


-- Verify encrypted session storage

SELECT
    LEFT(sid_hash, 12) AS session_reference,
    LEFT(payload, 30) AS encrypted_preview,
    FROM_UNIXTIME(expires_at / 1000) AS expires
FROM sessions;