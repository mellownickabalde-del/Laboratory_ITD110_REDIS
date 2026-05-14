const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { connectDB } = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // This must come FIRST

// CHALLENGE: Data Normalization Middleware
app.use('/api/students', (req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT') {
        
        // 1. Capitalize first letter of each word in Name
        if (req.body.name) {
            req.body.name = req.body.name
                .split(' ')                          // Split by spaces
                .map(word =>                         // For each word...
                    word.charAt(0).toUpperCase() +   // Capitalize first letter
                    word.slice(1).toLowerCase()      // Make the rest lowercase
                )
                .join(' ');                          // Join back together
        }

        // 2. Ensure Email is lowercase
        if (req.body.email) {
            req.body.email = req.body.email.toLowerCase().trim();
        }
    }
    next();
});

// Routes
app.use('/api/students', studentRoutes);

const PORT = process.env.PORT || 3000;

const start = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    } catch (error) {
        console.error(error);
    }
};

start();