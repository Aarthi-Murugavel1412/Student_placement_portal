const mongoose = require('mongoose');

const learningPathSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job_role_id: { type: mongoose.Schema.Types.ObjectId, ref: 'JobRole' },
  role_title: { type: String },
  total_steps: { type: Number, default: 0 },
  completed_steps: { type: Number, default: 0 },
  completion_percentage: { type: Number, default: 0 },
  estimated_days: { type: Number, default: 0 },
  steps: [
    {
      step_number: { type: Number },
      skill_name: { type: String },
      target_proficiency: { type: String },
      resources: [{ title: String, url: String, platform: String }],
      is_completed: { type: Boolean, default: false },
      completed_at: { type: Date }
    }
  ],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LearningPath', learningPathSchema);