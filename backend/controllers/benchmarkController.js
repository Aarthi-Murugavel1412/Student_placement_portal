// backend/controllers/benchmarkController.js
const SkillGap = require("../models/SkillGap");
const { Assessment } = require("../models/Assessment");
const SkillVector = require("../models/SkillVector");

const getBenchmark = async (req, res) => {
  try {
    const { studentId, jobRole } = req.query;

    const [allGaps, myGap, allVectors, myVector, allAssessments, myAssessment] =
      await Promise.all([
        SkillGap.find({ jobRole }),
        SkillGap.findOne({ studentId, jobRole }).sort({ analyzedAt: -1 }),
        SkillVector.find({ jobRole }),
        SkillVector.findOne({ studentId, jobRole }).sort({ recordedAt: -1 }),
        Assessment.find(),
        Assessment.findOne({ studentId }).sort({ completedAt: -1 }),
      ]);

    const avg = (arr, key) =>
      arr.length
        ? parseFloat(
            (arr.reduce((s, x) => s + (x[key] ?? 0), 0) / arr.length).toFixed(
              1,
            ),
          )
        : 0;

    const batchAvgGap = avg(allGaps, "overallGapScore");
    const batchAvgReadiness = avg(allVectors, "readinessPercent");
    const batchAvgAssessment = allAssessments.length
      ? parseFloat(
          (
            allAssessments.reduce(
              (s, a) => s + (a.correctCount / a.totalQuestions) * 100,
              0,
            ) / allAssessments.length
          ).toFixed(1),
        )
      : 0;

    const myGapScore = myGap?.overallGapScore ?? 0;
    const myReadiness = myVector?.readinessPercent ?? 0;
    const myAssessmentScore = myAssessment
      ? parseFloat(
          (
            (myAssessment.correctCount / myAssessment.totalQuestions) *
            100
          ).toFixed(1),
        )
      : 0;

    const totalStudents = allGaps.length;
    const rank =
      allGaps.filter((g) => g.overallGapScore > myGapScore).length + 1;

    res.json({
      student: {
        gapScore: myGapScore,
        readiness: myReadiness,
        assessment: myAssessmentScore,
      },
      batch: {
        gapScore: batchAvgGap,
        readiness: batchAvgReadiness,
        assessment: batchAvgAssessment,
      },
      rank,
      totalStudents,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { getBenchmark };
