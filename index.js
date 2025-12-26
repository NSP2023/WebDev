const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// ===== MIDDLEWARE (must be BEFORE routes) =====
app.use(cors());
app.use(express.json()); // parse JSON body
app.use((req, res, next) => {
    console.log(`${req.method} request for ${req.url}`);
    next();
});

// ===== ROUTES =====
const userRouter = require('./routes/userRoutes');
const workoutRouter = require('./routes/workoutRoutes');
const trainerRouter = require('./routes/trainerRoutes'); 
const scheduledWorkoutRouter = require('./routes/scheduledWorkoutRoutes'); // for scheduling workouts

app.use('/api/users', userRouter);
app.use('/api/workouts', workoutRouter);
app.use('/api/trainers', trainerRouter);
app.use('/api/schedules', scheduledWorkoutRouter);

// ===== TEST route =====
app.get('/check', (req, res) => {
    res.json({ message: "Hello from the router!" });
});

// ===== MONGODB CONNECTION =====
mongoose.connect(process.env.MongoDB_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Error connecting to MongoDB:', error);
    });
