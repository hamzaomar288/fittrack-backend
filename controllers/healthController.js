// Function to check the API status
const getHealth = (req, res) => {
    // Return a successful JSON response
    res.status(200).json({
        status: 'success',
        message: 'FitTrack API is running'
    });
};
// Export the function to healthRoutes.js
module.exports = { getHealth };