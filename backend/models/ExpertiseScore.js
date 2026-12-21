const mongoose = require("mongoose");

const expertiseScoreSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  user_email: {
    type: String,
    required: true,
  },
  skill_name: {
    type: String,
    required: true,
  },
  category_name: {
    type: String,
  },
  // Score components
  quiz_score: {
    type: Number,
    default: 0, // from MCQ quiz (max 100)
  },
  evidence_score: {
    type: Number,
    default: 0, // from documents (certificates, github, projects)
  },
  self_score: {
    type: Number,
    default: 0, // from self declared proficiency
  },
  // Final calculated score
  total_score: {
    type: Number,
    default: 0, // weighted average
  },
  // Proficiency based on total score
  final_proficiency: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
    default: "Beginner",
  },
  // Score breakdown
  score_breakdown: {
    quiz_weight: { type: Number, default: 50 }, // 50% weight
    evidence_weight: { type: Number, default: 30 }, // 30% weight
    self_weight: { type: Number, default: 20 }, // 20% weight
  },
  is_verified: {
    type: Boolean,
    default: false,
  },
  calculated_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("ExpertiseScore", expertiseScoreSchema);
