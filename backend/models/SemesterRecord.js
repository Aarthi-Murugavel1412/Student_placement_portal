// backend/models/SemesterRecord.js
const mongoose = require("mongoose");

const skillSnapshotSchema = new mongoose.Schema({
  skillName: { type: String, required: true },
  category: { type: String },
  quizScore: { type: Number, default: 0 },       // quiz score 0-100
  evidenceScore: { type: Number, default: 0 },   // document evidence
  selfScore: { type: Number, default: 0 },       // self-declared
  totalScore: { type: Number, default: 0 },      // weighted total
  proficiency: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
    default: "Beginner",
  },
  requiredLevel: { type: Number, default: 0 },   // for target job role (0-10)
  currentLevel: { type: Number, default: 0 },    // mapped from skill score (0-10)
  gap: { type: Number, default: 0 },             // requiredLevel - currentLevel
});

const semesterRecordSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  semester: { type: Number, required: true, min: 1, max: 8 },
  academicYear: { type: String, required: true },  // e.g. "2024-25"
  targetJobRole: { type: String, default: "Software Engineer" },
  skills: [skillSnapshotSchema],
  // Aggregate metrics
  avgQuizScore: { type: Number, default: 0 },
  avgTotalScore: { type: Number, default: 0 },
  avgGap: { type: Number, default: 0 },
  overallReadiness: { type: Number, default: 0 }, // % (0-100)
  // Growth from previous semester (filled by controller)
  growthRate: { type: Number, default: 0 },       // % change in avgTotalScore
  gapReduction: { type: Number, default: 0 },     // reduction in avgGap vs prev sem
  skillsImproved: { type: Number, default: 0 },
  // Pattern flags
  gapAlertTriggered: { type: Boolean, default: false },
  alertMessage: { type: String, default: "" },
  recordedAt: { type: Date, default: Date.now },
});

// Compound unique index: one record per student per semester per academic year
semesterRecordSchema.index(
  { studentId: 1, semester: 1, academicYear: 1 },
  { unique: true }
);

module.exports = mongoose.model("SemesterRecord", semesterRecordSchema);
