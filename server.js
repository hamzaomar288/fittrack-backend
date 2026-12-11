// Load the variables from the .env file
require('dotenv').config();
// Import the application from index.js
const { app } = require('./index.js');
// Get the port from .env
const PORT = Number(process.env.PORT) || 3000;
// Get the hostname from .env
const HOSTNAME = process.env.HOSTNAME || '127.0.0.1';
// Start the server
app.listen(PORT, HOSTNAME, () => {
    // Display the server address in the terminal
    console.log(`Server is running at http://${HOSTNAME}:${PORT}`);
});