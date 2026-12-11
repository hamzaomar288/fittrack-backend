// Import app from index.js
const { app } = require('./index.js');
// Set the server port
const PORT = 3000;
// Set the local IPv4 address
const HOSTNAME = '127.0.0.1';
// Start the server
app.listen(PORT, HOSTNAME, () => {
    // Display a message when the server starts
    console.log(`Server is running at http://${HOSTNAME}:${PORT}`);
});