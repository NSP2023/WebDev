const express = require('express');
const router = express.Router();
const { createSchedule, getSchedules } = require('../controllers/scheduleController');

// POST -> create new scheduled workout
router.post('/', createSchedule);

// GET -> get all scheduled workouts
router.get('/', getSchedules);

module.exports = router;
