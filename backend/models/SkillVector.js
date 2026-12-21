// backend/models/SkillVector.js
const mongoose = require("mongoose");

const skillVectorSchema = new mongoose.Schema({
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
  skill_vectors: [
    {
      skill_name: { type: String, required: true },
      category_name: { type: String },
      required_proficiency: { type: String },
      student_proficiency: { type: String, default: "None" },
      required_score: { type: Number, default: 0 },
      student_score: { type: Number, default: 0 },
      gap_score: { type: Number, default: 0 },
      gap_percentage: { type: Number, default: 100 },
      importance: { type: String },
      weightage: { type: Number, default: 10 },
      is_met: { type: Boolean, default: false },
    },
  ],
  overall_match_percentage: {
    type: Number,
    default: 0,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("SkillVector", skillVectorSchema);
