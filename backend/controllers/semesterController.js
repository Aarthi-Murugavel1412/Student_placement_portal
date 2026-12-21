// backend/controllers/semesterController.js
const SemesterRecord = require("../models/SemesterRecord");
const ExpertiseScore = require("../models/ExpertiseScore");
const SkillGap = require("../models/SkillGap");

// Job role required levels (0-10 scale mirrors skillGapController)
const JOB_REQUIREMENTS = {
  "Software Engineer":    { DSA: 8, OOP: 8, DBMS: 7, OS: 6, Networking: 5, WebDev: 7 },
  "Data Analyst":         { Python: 8, SQL: 9, Statistics: 8, ML: 6, Visualization: 7, Excel: 7 },
  "Full Stack Developer": { React: 8, NodeJS: 8, MongoDB: 7, REST: 8, CSS: 6, Git: 7 },
  "Cloud Engineer":       { AWS: 8, Linux: 7, Networking: 8, Docker: 7, Python: 6, Security: 6 },
};

// Helper: map a 0-100 total_score to 0-10 proficiency level
const scoreToLevel = (score) => parseFloat((score / 10).toFixed(2));

// Helper: decide gap alert message
const buildAlertMessage = (avgGap, growthRate, gapReduction) => {
  const alerts = [];
  if (avgGap > 4) alerts.push(`High skill gap (avg gap: ${avgGap.toFixed(1)})`);
  if (growthRate < 0) alerts.push(`Negative growth this semester (${growthRate.toFixed(1)}%)`);
  if (gapReduction < 0) alerts.push(`Gap worsened by ${Math.abs(gapReduction).toFixed(1)} points`);
  return alerts.join("; ");
};

// ── POST /api/semester/record ─────────────────────────────────────────────────
// Body: { studentId, semester, academicYear, targetJobRole }
// Auto-pulls ExpertiseScore data for the student and computes metrics
const recordSemester = async (req, res) => {
  try {
    const { studentId, semester, academicYear, targetJobRole } = req.body;
    if (!studentId || !semester || !academicYear)
      return res.status(400).json({ message: "studentId, semester, and academicYear are required" });

    const jobRole = targetJobRole || "Software Engineer";
    const requirements = JOB_REQUIREMENTS[jobRole] || {};

    // Pull latest expertise scores
    const scores = await ExpertiseScore.find({ user_id: studentId });
    if (!scores || scores.length === 0)
      return res.status(404).json({ message: "No expertise scores found. Complete skill quizzes first." });

    // Build skill snapshots
    const skills = scores.map((s) => {
      const reqLevel = requirements[s.skill_name] ?? 0;
      const currentLevel = scoreToLevel(s.total_score);
      const gap = Math.max(0, parseFloat((reqLevel - currentLevel).toFixed(2)));
      return {
        skillName: s.skill_name,
        category: s.category_name || "",
        quizScore: s.quiz_score,
        evidenceScore: s.evidence_score,
        selfScore: s.self_score,
        totalScore: s.total_score,
        proficiency: s.final_proficiency,
        requiredLevel: reqLevel,
        currentLevel,
        gap,
      };
    });

    const avg = (arr) =>
      arr.length ? parseFloat((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 0;

    const avgQuizScore   = avg(skills.map((s) => s.quizScore));
    const avgTotalScore  = avg(skills.map((s) => s.totalScore));
    const avgGap         = avg(skills.map((s) => s.gap));
    const overallReadiness = parseFloat(
      Math.min(100, Math.max(0, (1 - avgGap / 10) * 100)).toFixed(1)
    );

    // Compare with previous semester for growth
    const prevRecord = await SemesterRecord.findOne({ studentId, academicYear })
      .where("semester").lt(semester)
      .sort({ semester: -1 });

    const growthRate = prevRecord
      ? parseFloat(((avgTotalScore - prevRecord.avgTotalScore) / Math.max(prevRecord.avgTotalScore, 1) * 100).toFixed(2))
      : 0;

    const gapReduction = prevRecord
      ? parseFloat((prevRecord.avgGap - avgGap).toFixed(2))
      : 0;

    const skillsImproved = prevRecord
      ? skills.filter((s) => {
          const prev = prevRecord.skills.find((ps) => ps.skillName === s.skillName);
          return prev && s.totalScore > prev.totalScore;
        }).length
      : 0;

    const alertMessage = buildAlertMessage(avgGap, growthRate, gapReduction);
    const gapAlertTriggered = alertMessage.length > 0;

    // Also persist a SkillGap document for cross-reference
    const currentSkillsMap = {};
    skills.forEach((s) => { currentSkillsMap[s.skillName] = s.currentLevel; });
    await SkillGap.create({
      studentId,
      jobRole,
      skills: skills.map((s) => ({
        skillName: s.skillName,
        required: s.requiredLevel,
        current: s.currentLevel,
        gap: s.gap,
      })),
      overallGapScore: avgGap,
    }).catch(() => {}); // ignore duplicate errors

    const record = await SemesterRecord.findOneAndUpdate(
      { studentId, semester, academicYear },
      {
        targetJobRole: jobRole,
        skills,
        avgQuizScore,
        avgTotalScore,
        avgGap,
        overallReadiness,
        growthRate,
        gapReduction,
        skillsImproved,
        gapAlertTriggered,
        alertMessage,
        recordedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    res.status(201).json({
      message: gapAlertTriggered ? `⚠️ Semester recorded with alerts: ${alertMessage}` : "✅ Semester recorded successfully",
      data: record,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── GET /api/semester/:studentId ──────────────────────────────────────────────
// Returns all semester records for a student, sorted by semester asc
const getSemesterHistory = async (req, res) => {
  try {
    const records = await SemesterRecord.find({ studentId: req.params.studentId }).sort({ academicYear: 1, semester: 1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── GET /api/semester/:studentId/growth ───────────────────────────────────────
// Returns growth pattern analysis across semesters
const getGrowthAnalysis = async (req, res) => {
  try {
    const records = await SemesterRecord.find({ studentId: req.params.studentId }).sort({ academicYear: 1, semester: 1 });
    if (records.length === 0) return res.json({ records: [], patterns: [], summary: null });

    // Build trend per skill across semesters
    const allSkillNames = [...new Set(records.flatMap((r) => r.skills.map((s) => s.skillName)))];
    const skillTrends = allSkillNames.map((skillName) => {
      const trend = records.map((r) => {
        const s = r.skills.find((sk) => sk.skillName === skillName);
        return {
          label: `Sem ${r.semester} (${r.academicYear})`,
          score: s ? s.totalScore : null,
          proficiency: s ? s.proficiency : null,
          gap: s ? s.gap : null,
        };
      });
      const validScores = trend.filter((t) => t.score !== null).map((t) => t.score);
      const improvement = validScores.length >= 2
        ? parseFloat((validScores[validScores.length - 1] - validScores[0]).toFixed(2))
        : 0;
      return { skillName, trend, improvement };
    });

    // Pattern flags across semesters
    const patterns = records.map((r, i) => ({
      semester: r.semester,
      academicYear: r.academicYear,
      avgTotalScore: r.avgTotalScore,
      avgGap: r.avgGap,
      growthRate: r.growthRate,
      gapReduction: r.gapReduction,
      skillsImproved: r.skillsImproved,
      overallReadiness: r.overallReadiness,
      alerts: r.gapAlertTriggered ? r.alertMessage : null,
      trend:
        i === 0
          ? "Initial"
          : r.growthRate > 10
          ? "🚀 High Growth"
          : r.growthRate > 0
          ? "📈 Growing"
          : r.growthRate === 0
          ? "➡️ Stagnant"
          : "📉 Declining",
    }));

    // Summary
    const latest = records[records.length - 1];
    const first = records[0];
    const totalGrowth = parseFloat(
      ((latest.avgTotalScore - first.avgTotalScore) / Math.max(first.avgTotalScore, 1) * 100).toFixed(2)
    );
    const totalGapReduction = parseFloat((first.avgGap - latest.avgGap).toFixed(2));
    const mostImprovedSkill = skillTrends.sort((a, b) => b.improvement - a.improvement)[0];

    const summary = {
      totalSemesters: records.length,
      totalGrowthPercent: totalGrowth,
      totalGapReduction,
      currentReadiness: latest.overallReadiness,
      currentAvgScore: latest.avgTotalScore,
      mostImprovedSkill: mostImprovedSkill?.skillName,
      mostImprovedBy: mostImprovedSkill?.improvement,
      activeAlerts: records.filter((r) => r.gapAlertTriggered).length,
    };

    res.json({ records, patterns, skillTrends, summary });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── GET /api/semester/roles ───────────────────────────────────────────────────
const getJobRoles = async (req, res) => {
  res.json(Object.keys(JOB_REQUIREMENTS));
};

module.exports = { recordSemester, getSemesterHistory, getGrowthAnalysis, getJobRoles };
