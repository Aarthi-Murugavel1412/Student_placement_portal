// backend/controllers/alertController.js
const Alert = require("../models/Alert");
const SkillGap = require("../models/SkillGap");
const SkillVector = require("../models/SkillVector");
const ReadinessScore = require("../models/ReadinessScore");

const generateAlerts = async (req, res) => {
  try {
    const { studentId, jobRole } = req.body;
    const alerts = [];

    const [gap, vector, readiness] = await Promise.all([
      SkillGap.findOne({ studentId, jobRole }).sort({ analyzedAt: -1 }),
      SkillVector.findOne({ studentId, jobRole }).sort({ recordedAt: -1 }),
      ReadinessScore.findOne({ studentId, jobRole }).sort({ computedAt: -1 }),
    ]);

    if (gap && gap.overallGapScore >= 5) {
      alerts.push({
        studentId,
        type: "gap",
        severity: "Critical",
        message: `High skill gap of ${gap.overallGapScore}/10 detected for ${jobRole}. Immediate upskilling required.`,
      });
    } else if (gap && gap.overallGapScore >= 3) {
      alerts.push({
        studentId,
        type: "gap",
        severity: "Warning",
        message: `Moderate skill gap of ${gap.overallGapScore}/10 for ${jobRole}. Review recommended resources.`,
      });
    }

    if (vector && vector.readinessPercent < 50) {
      alerts.push({
        studentId,
        type: "readiness",
        severity: "Critical",
        message: `Cosine similarity readiness is only ${vector.readinessPercent}%. Significant skill alignment needed.`,
      });
    } else if (vector && vector.readinessPercent < 70) {
      alerts.push({
        studentId,
        type: "readiness",
        severity: "Warning",
        message: `Readiness at ${vector.readinessPercent}%. Keep improving to reach placement threshold.`,
      });
    }

    if (readiness && !readiness.placementReady) {
      alerts.push({
        studentId,
        type: "readiness",
        severity: "Warning",
        message: `Placement readiness score is ${readiness.finalScore}% (Grade ${readiness.grade}). Target 70%+ for placement eligibility.`,
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        studentId,
        type: "readiness",
        severity: "Info",
        message: `Great progress! Your skill profile for ${jobRole} looks strong. Keep maintaining your scores.`,
      });
    }

    await Alert.insertMany(alerts);
    res
      .status(201)
      .json({
        message: "Alerts generated",
        count: alerts.length,
        data: alerts,
      });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ studentId: req.params.studentId })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const markRead = async (req, res) => {
  try {
    await Alert.updateMany(
      { studentId: req.params.studentId },
      { isRead: true },
    );
    res.json({ message: "All alerts marked as read" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { generateAlerts, getAlerts, markRead };
