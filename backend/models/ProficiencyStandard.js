const mongoose = require("mongoose");

const proficiencyStandardSchema = new mongoose.Schema({
  skill_name: {
    type: String,
    required: true,
  },
  category_name: {
    type: String,
    required: true,
  },
  levels: {
    beginner: {
      label: { type: String, default: "Beginner" },
      score_range: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 25 },
      },
      description: { type: String },
      industry_benchmark: { type: String },
      expected_skills: [String],
      typical_role: { type: String },
    },
    intermediate: {
      label: { type: String, default: "Intermediate" },
      score_range: {
        min: { type: Number, default: 26 },
        max: { type: Number, default: 50 },
      },
      description: { type: String },
      industry_benchmark: { type: String },
      expected_skills: [String],
      typical_role: { type: String },
    },
    advanced: {
      label: { type: String, default: "Advanced" },
      score_range: {
        min: { type: Number, default: 51 },
        max: { type: Number, default: 75 },
      },
      description: { type: String },
      industry_benchmark: { type: String },
      expected_skills: [String],
      typical_role: { type: String },
    },
    expert: {
      label: { type: String, default: "Expert" },
      score_range: {
        min: { type: Number, default: 76 },
        max: { type: Number, default: 100 },
      },
      description: { type: String },
      industry_benchmark: { type: String },
      expected_skills: [String],
      typical_role: { type: String },
    },
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model(
  "ProficiencyStandard",
  proficiencyStandardSchema,
);
