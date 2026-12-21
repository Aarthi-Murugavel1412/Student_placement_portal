// backend/models/ReadinessScore.js
const mongoose = require("mongoose");

const readinessSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  jobRole: { type: String },
  components: {
    skillGapScore: { type: Number }, // 0-100
    assessmentScore: { type: Number }, // 0-100
    cosineSimilarity: { type: Number }, // 0-100
    progressTrend: { type: Number }, // 0-100
  },
  weights: {
    skillGap: { type: Number, default: 0.3 },
    assessment: { type: Number, default: 0.3 },
    cosine: { type: Number, default: 0.25 },
    trend: { type: Number, default: 0.15 },
  },
  finalScore: { type: Number },
  grade: { type: String }, // A / B / C / D
  placementReady: { type: Boolean },
  computedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("ReadinessScore", readinessSchema);
