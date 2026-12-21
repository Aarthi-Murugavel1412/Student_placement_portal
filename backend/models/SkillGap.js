// backend/models/SkillGap.js
const mongoose = require("mongoose");

const skillGapSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  jobRole: { type: String, required: true },
  skills: [
    {
      skillName: { type: String },
      required: { type: Number }, // required proficiency (0-10)
      current: { type: Number }, // student's current level (0-10)
      gap: { type: Number }, // required - current
    },
  ],
  overallGapScore: { type: Number }, // average gap across all skills
  analyzedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("SkillGap", skillGapSchema);
