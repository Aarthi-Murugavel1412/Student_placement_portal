// backend/controllers/reportController.js
const SkillGap = require("../models/SkillGap");
const SkillVector = require("../models/SkillVector");
const { Assessment } = require("../models/Assessment");
const ReadinessScore = require("../models/ReadinessScore");
const Progress = require("../models/Progress");
const Alert = require("../models/Alert");

const generateReport = async (req, res) => {
  try {
    const { studentId, jobRole } = req.query;

    const [gap, vector, assessment, readiness, progressList, alerts] =
      await Promise.all([
        SkillGap.findOne({ studentId, jobRole }).sort({ analyzedAt: -1 }),
        SkillVector.findOne({ studentId, jobRole }).sort({ recordedAt: -1 }),
        Assessment.findOne({ studentId }).sort({ completedAt: -1 }),
        ReadinessScore.findOne({ studentId, jobRole }).sort({ computedAt: -1 }),
        Progress.find({ studentId, jobRole }).sort({ recordedAt: -1 }).limit(5),
        Alert.find({ studentId }).sort({ createdAt: -1 }).limit(5),
      ]);

    const report = {
      generatedAt: new Date().toISOString(),
      studentId,
      jobRole,
      summary: {
        overallGapScore: gap?.overallGapScore ?? "N/A",
        readinessPercent: vector?.readinessPercent ?? "N/A",
        assessmentScore: assessment
          ? `${((assessment.correctCount / assessment.totalQuestions) * 100).toFixed(1)}%`
          : "N/A",
        placementReadyScore: readiness?.finalScore ?? "N/A",
        grade: readiness?.grade ?? "N/A",
        placementReady: readiness?.placementReady ?? false,
      },
      skillBreakdown: gap?.skills ?? [],
      progressHistory: progressList,
      recentAlerts: alerts.map((a) => ({
        severity: a.severity,
        message: a.message,
      })),
    };

    res.json(report);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { generateReport };
