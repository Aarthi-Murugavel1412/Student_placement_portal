// backend/routes/skillVectorRoute.js
const express = require("express");
const router = express.Router();
const {
  recordVector,
  getVectorHistory,
  getLatestVector,
} = require("../controllers/skillVectorController");
const verifyToken = require("../middleware/verifyToken");

router.post("/record", verifyToken, recordVector);
router.get("/history/:studentId", verifyToken, getVectorHistory);
router.get("/latest/:studentId", verifyToken, getLatestVector);

const SkillVector = require("../models/SkillVector");
const JobRole = require("../models/JobRole");
const ExpertiseProfile = require("../models/ExpertiseProfile");
const ExpertiseScore = require("../models/ExpertiseScore");
const { authMiddleware } = require("../middleware/authMiddleware");

// Proficiency to score mapping
const proficiencyToScore = (proficiency) => {
  switch (proficiency) {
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

// MAP student skills to job role
router.post("/map/:jobRoleId", authMiddleware, async (req, res) => {
  try {
    const jobRole = await JobRole.findById(req.params.jobRoleId);
    if (!jobRole) {
      return res.status(404).json({ message: "Job role not found!" });
    }

    // Get student expertise
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    const scores = await ExpertiseScore.find({
      user_id: req.user.id,
    });

    // Build skill vectors
    const skillVectors = jobRole.required_skills.map((reqSkill) => {
      // Find student's skill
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

      const is_met = student_score >= required_score;

      return {
        skill_name: reqSkill.skill_name,
        category_name: reqSkill.category_name,
        required_proficiency: reqSkill.required_proficiency,
        student_proficiency: studentSkill?.proficiency_level || "None",
        required_score,
        student_score,
        gap_score,
        gap_percentage,
        importance: reqSkill.importance,
        weightage: reqSkill.weightage,
        is_met,
      };
    });

    // Calculate overall match
    const totalWeightage = skillVectors.reduce(
      (sum, s) => sum + s.weightage,
      0,
    );

    const matchedWeightage = skillVectors
      .filter((s) => s.is_met)
      .reduce((sum, s) => sum + s.weightage, 0);

    const overall_match_percentage =
      totalWeightage > 0
        ? Math.round((matchedWeightage / totalWeightage) * 100)
        : 0;

    // Save or update skill vector
    const existing = await SkillVector.findOne({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId,
    });

    let skillVector;
    if (existing) {
      existing.skill_vectors = skillVectors;
      existing.overall_match_percentage = overall_match_percentage;
      existing.updated_at = new Date();
      skillVector = await existing.save();
    } else {
      skillVector = await SkillVector.create({
        user_id: req.user.id,
        job_role_id: req.params.jobRoleId,
        role_title: jobRole.role_title,
        skill_vectors: skillVectors,
        overall_match_percentage,
      });
    }

    res.status(200).json({
      message: "Skill vector mapped successfully!",
      skill_vector: skillVector,
      overall_match_percentage,
    });
  } catch (err) {
    console.error("Skill vector error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET my skill vectors
router.get("/my-vectors", authMiddleware, async (req, res) => {
  try {
    const vectors = await SkillVector.find({
      user_id: req.user.id,
    }).sort({ overall_match_percentage: -1 });

    res.status(200).json({
      message: "Skill vectors fetched!",
      vectors,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
