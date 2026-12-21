const mongoose = require('mongoose');

const placementReadinessSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  user_email: { type: String },
  job_role_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobRole'
  },
  role_title: { type: String },

  // Input features for AI model
  features: {
    total_skills: { type: Number, default: 0 },
    verified_skills: { type: Number, default: 0 },
    avg_quiz_score: { type: Number, default: 0 },
    certified_skills: { type: Number, default: 0 },
    evidence_score: { type: Number, default: 0 },
    must_have_met: { type: Number, default: 0 },
    must_have_total: { type: Number, default: 0 },
    overall_gap_match: { type: Number, default: 0 },
    years_experience: { type: Number, default: 0 },
    learning_completion: { type: Number, default: 0 }
  },

  // AI Prediction Output
  readiness_score: { type: Number, default: 0 },
  readiness_label: {
    type: String,
    enum: ['Not Ready', 'Low Ready', 'Moderate', 'High Ready', 'Placement Ready'],
    default: 'Not Ready'
  },
  confidence: { type: Number, default: 0 },

  // Comparison
  student_profile_score: { type: Number, default: 0 },
  job_profile_score: { type: Number, default: 100 },
  match_percentage: { type: Number, default: 0 },

  // Skill-wise comparison
  skill_comparison: [
    {
      skill_name: { type: String },
      student_score: { type: Number },
      job_required_score: { type: Number },
      match: { type: Boolean },
      gap: { type: Number }
    }
  ],

  // AI Insights
  strengths: [String],
  weaknesses: [String],
  ai_suggestions: [String],

  predicted_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PlacementReadiness', placementReadinessSchema);