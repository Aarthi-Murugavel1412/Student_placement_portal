// backend/controllers/progressController.js
const Progress = require("../models/Progress");
const SkillGap = require("../models/SkillGap");
const SkillVector = require("../models/SkillVector");
const { Assessment } = require("../models/Assessment");

const recordProgress = async (req, res) => {
  try {
    const { studentId, jobRole } = req.body;
    const now = new Date();

    const [gaps, vectors, assessments] = await Promise.all([
      SkillGap.find({ studentId, jobRole }).sort({ analyzedAt: -1 }).limit(1),
      SkillVector.find({ studentId, jobRole })
        .sort({ recordedAt: -1 })
        .limit(1),
      Assessment.find({ studentId }).sort({ completedAt: -1 }).limit(1),
    ]);

    const avgGapScore = gaps[0]?.overallGapScore ?? 0;
    const readinessPercent = vectors[0]?.readinessPercent ?? 0;
    const assessmentScore = assessments[0]
      ? parseFloat(
          (
            (assessments[0].correctCount / assessments[0].totalQuestions) *
            100
          ).toFixed(1),
        )
      : 0;

    const prev = await Progress.find({ studentId, jobRole })
      .sort({ recordedAt: -1 })
      .limit(1);
    const skillsImproved = prev[0]
      ? Math.max(
          0,
          Math.round((readinessPercent - prev[0].readinessPercent) / 10),
        )
      : 0;

    const record = await Progress.create({
      studentId,
      jobRole,
      week: Math.ceil(now.getDate() / 7),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      avgGapScore,
      readinessPercent,
      assessmentScore,
      skillsImproved,
    });

    res.status(201).json({ message: "Progress recorded", data: record });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const getProgress = async (req, res) => {
  try {
    const data = await Progress.find({ studentId: req.params.studentId }).sort({
      recordedAt: 1,
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { recordProgress, getProgress };
