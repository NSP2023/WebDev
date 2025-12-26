const express = require('express');
const router = express.Router();
const {
  createScheduledWorkout,
  getScheduledWorkouts,
  getScheduledWorkout,
  updateScheduledWorkout,
  deleteScheduledWorkout
} = require('../controllers/scheduledWorkoutController');

// POST → create scheduled workout
router.post('/', createScheduledWorkout);

// GET → all scheduled workouts
router.get('/', getScheduledWorkouts);

// GET → single scheduled workout
router.get('/:id', getScheduledWorkout);

// PATCH → update status
router.patch('/:id', updateScheduledWorkout);

// DELETE → delete scheduled workout
router.delete('/:id', deleteScheduledWorkout);

module.exports = router;
