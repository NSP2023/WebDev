const Schedule = require('../models/scheduleModel');
const User = require('../models/userModel');
const Trainer = require('../models/trainerModel');
const Workout = require('../models/workoutModel');

// Schedule a workout
const createSchedule = async (req, res) => {
    try {
        const { userId, trainerId, workoutId, scheduledDate, notes } = req.body;

        // 1️⃣ Validate user membership
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: "User not found" });
        if (!['premium', 'elite'].includes(user.membershipType)) {
            return res.status(403).json({ error: "User membership must be premium or elite" });
        }

        // 2️⃣ Check trainer availability
        const trainer = await Trainer.findById(trainerId);
        if (!trainer) return res.status(404).json({ error: "Trainer not found" });
        if (!trainer.available) return res.status(400).json({ error: "Trainer is not available" });

        // 3️⃣ Check for conflicting schedules for this user
        const conflict = await Schedule.findOne({
            userId,
            scheduledDate: new Date(scheduledDate)
        });
        if (conflict) return res.status(400).json({ error: "User already has a workout at this time" });

        // 4️⃣ Create schedule
        const schedule = await Schedule.create({
            userId,
            trainerId,
            workoutId,
            scheduledDate,
            notes
        });

        res.status(201).json(schedule);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all schedules
const getSchedules = async (req, res) => {
    try {
        const schedules = await Schedule.find()
            .populate('userId', 'name email membershipType')
            .populate('trainerId', 'name specialization')
            .populate('workoutId', 'title reps load difficulty');
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { createSchedule, getSchedules };
