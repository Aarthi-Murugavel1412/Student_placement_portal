const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job_role_id: { type: mongoose.Schema.Types.ObjectId, ref: 'JobRole' },
  role_title: { type: String },
  skill_name: { type: String, required: true },
  category_name: { type: String },
  gap_score: { type: Number, default: 0 },
  priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  resources: [
    {
      title: { type: String },
      type: { type: String }, // 'course', 'youtube', 'book', 'practice'
      platform: { type: String },
      url: { type: String },
      duration: { type: String },
      is_free: { type: Boolean, default: true }
    }
  ],
  is_accepted: { type: Boolean, default: false },
  is_completed: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Recommendation', recommendationSchema);