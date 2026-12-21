const mongoose = require("mongoose");

const gapAnalysisSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  job_role_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JobRole",
    required: true,
  },
  role_title: {
    type: String,
    required: true,
  },
  overall_match: {
    type: Number,
    default: 0,
  },
  readiness_level: {
    type: String,
    enum: [
      "Not Ready",
      "Beginner Ready",
      "Partially Ready",
      "Almost Ready",
      "Job Ready",
    ],
    default: "Not Ready",
  },
  critical_gaps: [
    {
      skill_name: { type: String },
      gap_score: { type: Number },
      importance: { type: String },
      priority: { type: String },
    },
  ],
  skill_gaps: [
    {
      skill_name: { type: String },
      category_name: { type: String },
      required_proficiency: { type: String },
      current_proficiency: { type: String },
      gap_score: { type: Number },
      gap_percentage: { type: Number },
      importance: { type: String },
      is_met: { type: Boolean },
    },
  ],
  analyzed_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("GapAnalysis", gapAnalysisSchema);
