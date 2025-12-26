const ScheduledWorkout = require('../models/scheduledWorkoutModel');
const User = require('../models/userModel');
const Trainer = require('../models/trainerModel');
const Workout = require('../models/workoutModel');

// Create a scheduled workout
const createScheduledWorkout = async (req, res) => {
  const { userId, trainerId, workoutId, scheduledDate, notes } = req.body;

  try {
    // 1. Validate user membership
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!['premium', 'elite'].includes(user.membershipType)) {
      return res.status(403).json({ error: 'User membership must be premium or elite' });
    }

    // 2. Check trainer availability
    const trainer = await Trainer.findById(trainerId);
    if (!trainer) return res.status(404).json({ error: 'Trainer not found' });
    if (!trainer.available) return res.status(400).json({ error: 'Trainer is not available' });

    // 3. Check conflicting scheduled workouts for this user (bonus)
    const conflict = await ScheduledWorkout.findOne({ user: userId, scheduledDate });
    if (conflict) return res.status(400).json({ error: 'User already has a workout scheduled at this time' });

    // 4. Check if workout exists
    const workout = await Workout.findById(workoutId);
    if (!workout) return res.status(404).json({ error: 'Workout not found' });

    // 5. Create scheduled workout
    const scheduledWorkout = await ScheduledWorkout.create({
      user: userId,
      trainer: trainerId,
      workout: workoutId,
      scheduledDate,
      notes
    });

    // 6. Update trainer availability if needed
    trainer.available = false; // optional: mark unavailable if you want
    await trainer.save();

    res.status(201).json(scheduledWorkout);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get all scheduled workouts
const getScheduledWorkouts = async (req, res) => {
  const workouts = await ScheduledWorkout.find()
    .populate('user', 'name email')
    .populate('trainer', 'name specialization')
    .populate('workout', 'title difficulty');

  res.status(200).json(workouts);
};

// Get single scheduled workout
const getScheduledWorkout = async (req, res) => {
  const { id } = req.params;
  const workout = await ScheduledWorkout.findById(id)
    .populate('user', 'name email')
    .populate('trainer', 'name specialization')
    .populate('workout', 'title difficulty');

  if (!workout) return res.status(404).json({ error: 'Scheduled workout not found' });

  res.status(200).json(workout);
};

// Update status of a scheduled workout
const updateScheduledWorkout = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const workout = await ScheduledWorkout.findByIdAndUpdate(id, { status }, { new: true });
  if (!workout) return res.status(404).json({ error: 'Scheduled workout not found' });

  res.status(200).json(workout);
};

// Delete a scheduled workout
const deleteScheduledWorkout = async (req, res) => {
  const { id } = req.params;
  const workout = await ScheduledWorkout.findByIdAndDelete(id);
  if (!workout) return res.status(404).json({ error: 'Scheduled workout not found' });

  res.status(200).json({ message: 'Scheduled workout deleted successfully' });
};

module.exports = {
  createScheduledWorkout,
  getScheduledWorkouts,
  getScheduledWorkout,
  updateScheduledWorkout,
  deleteScheduledWorkout
};
