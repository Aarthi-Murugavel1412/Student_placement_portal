// backend/controllers/readinessController.js
const ReadinessScore = require("../models/ReadinessScore");
const SkillGap = require("../models/SkillGap");
const SkillVector = require("../models/SkillVector");
const { Assessment } = require("../models/Assessment");
const Progress = require("../models/Progress");

const computeScore = async (req, res) => {
  try {
    const { studentId, jobRole } = req.body;

    const [gap, vector, assessment, progressList] = await Promise.all([
      SkillGap.findOne({ studentId, jobRole }).sort({ analyzedAt: -1 }),
      SkillVector.findOne({ studentId, jobRole }).sort({ recordedAt: -1 }),
      Assessment.findOne({ studentId }).sort({ completedAt: -1 }),
      Progress.find({ studentId, jobRole }).sort({ recordedAt: 1 }),
    ]);

    const maxGap = 10;
    const skillGapScore = gap
      ? parseFloat(((1 - gap.overallGapScore / maxGap) * 100).toFixed(1))
      : 0;
    const cosineSimilarity = vector
      ? parseFloat(vector.readinessPercent.toFixed(1))
      : 0;
    const assessmentScore = assessment
      ? parseFloat(
          ((assessment.correctCount / assessment.totalQuestions) * 100).toFixed(
            1,
          ),
        )
      : 0;

    let progressTrend = 50;
    if (progressList.length >= 2) {
      const first = progressList[0].readinessPercent;
      const last = progressList[progressList.length - 1].readinessPercent;
      progressTrend = Math.min(100, Math.max(0, 50 + (last - first)));
    }

    const w = { skillGap: 0.3, assessment: 0.3, cosine: 0.25, trend: 0.15 };
    const finalScore = parseFloat(
      (
        skillGapScore * w.skillGap +
        assessmentScore * w.assessment +
        cosineSimilarity * w.cosine +
        progressTrend * w.trend
      ).toFixed(1),
    );

    const grade =
      finalScore >= 80
        ? "A"
        : finalScore >= 65
          ? "B"
          : finalScore >= 50
            ? "C"
            : "D";
    const placementReady = finalScore >= 70;

    const result = await ReadinessScore.create({
      studentId,
      jobRole,
      components: {
        skillGapScore,
        assessmentScore,
        cosineSimilarity,
        progressTrend,
      },
      finalScore,
      grade,
      placementReady,
    });

    res.status(201).json({ message: "Readiness computed", data: result });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const getReadiness = async (req, res) => {
  try {
    const data = await ReadinessScore.find({ studentId: req.params.studentId })
      .sort({ computedAt: -1 })
      .limit(5);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { computeScore, getReadiness };
