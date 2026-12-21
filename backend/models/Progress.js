// backend/models/Progress.js
const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  jobRole: { type: String },
  week: { type: Number },
  month: { type: Number },
  year: { type: Number },
  avgGapScore: { type: Number },
  readinessPercent: { type: Number },
  assessmentScore: { type: Number },
  skillsImproved: { type: Number },
  recordedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Progress", progressSchema);
