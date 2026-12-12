-- FITTRACK DATABASE PERMISSIONS

-- Create the application account

CREATE USER IF NOT EXISTS
'fittrack_app'@'localhost'
IDENTIFIED BY 'YOUR_NEW_PASSWORD';


-- Configure the account password

ALTER USER 'fittrack_app'@'localhost'
IDENTIFIED BY 'YOUR_NEW_PASSWORD';


-- Remove previous privileges

REVOKE ALL PRIVILEGES, GRANT OPTION
FROM 'fittrack_app'@'localhost';


-- Users permissions

GRANT SELECT, INSERT
ON fittrack.users
TO 'fittrack_app'@'localhost';


-- Programs permissions

GRANT SELECT, INSERT, UPDATE, DELETE
ON fittrack.programs
TO 'fittrack_app'@'localhost';


-- Schedules permissions

GRANT SELECT, INSERT, UPDATE, DELETE
ON fittrack.schedules
TO 'fittrack_app'@'localhost';


-- Bookings permissions

GRANT SELECT, INSERT, UPDATE
ON fittrack.bookings
TO 'fittrack_app'@'localhost';


-- Workouts permissions

GRANT SELECT, INSERT, UPDATE, DELETE
ON fittrack.workouts
TO 'fittrack_app'@'localhost';


-- Sessions permissions

GRANT SELECT, INSERT, UPDATE, DELETE
ON fittrack.sessions
TO 'fittrack_app'@'localhost';


-- Verify permissions

SHOW GRANTS FOR 'fittrack_app'@'localhost';