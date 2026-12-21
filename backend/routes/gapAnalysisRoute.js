const express = require("express");
const router = express.Router();
const GapAnalysis = require("../models/GapAnalysis");
const JobRole = require("../models/JobRole");
const ExpertiseProfile = require("../models/ExpertiseProfile");
const ExpertiseScore = require("../models/ExpertiseScore");
const { authMiddleware } = require("../middleware/authMiddleware");

const proficiencyToScore = (p) => {
  switch (p) {
    case "Expert":
      return 100;
    case "Advanced":
      return 75;
    case "Intermediate":
      return 50;
    case "Beginner":
      return 25;
    default:
      return 0;
  }
};

const getReadinessLevel = (match) => {
  if (match >= 90) return "Job Ready";
  if (match >= 75) return "Almost Ready";
  if (match >= 50) return "Partially Ready";
  if (match >= 25) return "Beginner Ready";
  return "Not Ready";
};

// ANALYZE gap for a job role
router.post("/analyze/:jobRoleId", authMiddleware, async (req, res) => {
  try {
    const jobRole = await JobRole.findById(req.params.jobRoleId);
    if (!jobRole) {
      return res.status(404).json({ message: "Job role not found!" });
    }

    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    const scores = await ExpertiseScore.find({
      user_id: req.user.id,
    });

    // Calculate gaps
    const skill_gaps = jobRole.required_skills.map((reqSkill) => {
      const studentSkill = profile?.skills.find(
        (s) => s.skill_name.toLowerCase() === reqSkill.skill_name.toLowerCase(),
      );

      const studentScore = scores.find(
        (s) => s.skill_name.toLowerCase() === reqSkill.skill_name.toLowerCase(),
      );

      const required_score = proficiencyToScore(reqSkill.required_proficiency);
      const student_score =
        studentScore?.total_score ||
        proficiencyToScore(studentSkill?.proficiency_level) ||
        0;

      const gap_score = Math.max(0, required_score - student_score);
      const gap_percentage =
        required_score > 0 ? Math.round((gap_score / required_score) * 100) : 0;

      return {
        skill_name: reqSkill.skill_name,
        category_name: reqSkill.category_name,
        required_proficiency: reqSkill.required_proficiency,
        current_proficiency: studentSkill?.proficiency_level || "None",
        gap_score,
        gap_percentage,
        importance: reqSkill.importance,
        weightage: reqSkill.weightage,
        is_met: student_score >= required_score,
      };
    });

    // Calculate overall match
    const totalWeightage = skill_gaps.reduce((sum, s) => sum + s.weightage, 0);
    const matchedWeightage = skill_gaps
      .filter((s) => s.is_met)
      .reduce((sum, s) => sum + s.weightage, 0);

    const overall_match =
      totalWeightage > 0
        ? Math.round((matchedWeightage / totalWeightage) * 100)
        : 0;

    const readiness_level = getReadinessLevel(overall_match);

    // Critical gaps — Must Have skills not met
    const critical_gaps = skill_gaps
      .filter((s) => !s.is_met && s.importance === "Must Have")
      .sort((a, b) => b.gap_score - a.gap_score)
      .map((s) => ({
        skill_name: s.skill_name,
        gap_score: s.gap_score,
        importance: s.importance,
        priority:
          s.gap_score >= 50 ? "High" : s.gap_score >= 25 ? "Medium" : "Low",
      }));

    // Save gap analysis
    const existing = await GapAnalysis.findOne({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId,
    });

    let analysis;
    if (existing) {
      existing.overall_match = overall_match;
      existing.readiness_level = readiness_level;
      existing.critical_gaps = critical_gaps;
      existing.skill_gaps = skill_gaps;
      existing.analyzed_at = new Date();
      analysis = await existing.save();
    } else {
      analysis = await GapAnalysis.create({
        user_id: req.user.id,
        job_role_id: req.params.jobRoleId,
        role_title: jobRole.role_title,
        overall_match,
        readiness_level,
        critical_gaps,
        skill_gaps,
      });
    }

    res.status(200).json({
      message: "Gap analysis complete!",
      analysis,
    });
  } catch (err) {
    console.error("Gap analysis error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET my gap analyses
router.get("/my-analyses", authMiddleware, async (req, res) => {
  try {
    const analyses = await GapAnalysis.find({
      user_id: req.user.id,
    }).sort({ overall_match: -1 });

    res.status(200).json({
      message: "Gap analyses fetched!",
      analyses,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET all analyses (TNP Officer)
router.get("/all-analyses", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "Access denied!" });
    }

    const analyses = await GapAnalysis.find().sort({ analyzed_at: -1 });

    res.status(200).json({
      message: "All analyses fetched!",
      analyses,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
