const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const scheduledWorkoutSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  trainer: { type: Schema.Types.ObjectId, ref: 'Trainer', required: true },
  workout: { type: Schema.Types.ObjectId, ref: 'Workout', required: true },
  scheduledDate: { type: Date, required: true },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('ScheduledWorkout', scheduledWorkoutSchema);
