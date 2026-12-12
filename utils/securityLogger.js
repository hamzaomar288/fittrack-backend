// Import Node.js built-in modules
const fs = require('fs');
const path = require('path');

// Define the logs folder
const logDirectory = path.join(__dirname, '..', 'logs');

// Define the security log file
const logFile = path.join(logDirectory, 'security.log');

// Function to record security events
const logSecurityEvent = (level, event, details = {}) => {

    // Create a security log entry
    const logEntry = {
        timestamp: new Date().toISOString(),
        level: level,
        event: event,
        details: details
    };

    // Convert the log entry into JSON text
    const logMessage = JSON.stringify(logEntry);

    // Display the event in the terminal
    console.log(logMessage);

    try {

        // Create the logs folder if it does not exist
        fs.mkdirSync(logDirectory, { recursive: true });

        // Save the event without deleting previous logs
        fs.appendFileSync(logFile, logMessage + '\n', 'utf8');

    } catch (error) {

        // Display an error if logging fails
        console.error('Security logging failed:', error.code || error.name);

    }
};

// Export the logging function
module.exports = { logSecurityEvent };