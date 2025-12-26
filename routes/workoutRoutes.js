const express = require('express');
const router = express.Router();

const {
  getWorkouts,
  getWorkout,
  createWorkout,
  deleteWorkout,
  updateWorkout
} = require('../controllers/workoutController');

// GET all workouts
router.get('/', getWorkouts);

// GET workouts by difficulty (filter)
router.get('/filter', async (req, res) => {
  const Workout = require('../models/workoutModel');
  const { difficulty } = req.query;

  const workouts = await Workout.find({ difficulty });
  res.status(200).json(workouts);
});

// GET single workout
router.get('/:id', getWorkout);

// POST new workout
router.post('/', createWorkout);

// DELETE workout
router.delete('/:id', deleteWorkout);

// UPDATE workout
router.patch('/:id', updateWorkout);

module.exports = router;
