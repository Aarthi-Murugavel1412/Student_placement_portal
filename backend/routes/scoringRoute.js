const express = require("express");
const router = express.Router();
const ExpertiseScore = require("../models/ExpertiseScore");
const ExpertiseProfile = require("../models/ExpertiseProfile");
const Document = require("../models/Document");
const { authMiddleware } = require("../middleware/authMiddleware");

// Calculate proficiency from total score
const getProficiency = (score) => {
  if (score >= 76) return "Expert";
  if (score >= 51) return "Advanced";
  if (score >= 26) return "Intermediate";
  return "Beginner";
};

// Get self score from proficiency level
const getSelfScore = (proficiency_level) => {
  switch (proficiency_level) {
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

// CALCULATE score for a skill
router.post("/calculate", authMiddleware, async (req, res) => {
  const { skill_name } = req.body;

  try {
    // Get expertise profile
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({
        message: "No expertise profile found! Create one first.",
      });
    }

    // Find skill in profile
    const skill = profile.skills.find((s) => s.skill_name === skill_name);

    if (!skill) {
      return res.status(404).json({
        message: `Skill ${skill_name} not found in your profile!`,
      });
    }

    // Get quiz score
    const quiz_score = skill.quiz_score || 0;

    // Get evidence score from documents
    const documents = await Document.find({
      user_id: req.user.id,
      skill_name,
      verification_status: "verified",
    });

    const evidence_score = Math.min(
      documents.reduce((sum, doc) => sum + doc.evidence_score, 0),
      100, // cap at 100
    );

    // Get self declared score
    const self_score = getSelfScore(skill.proficiency_level);

    // Calculate weighted total score
    // Quiz: 50%, Evidence: 30%, Self: 20%
    const total_score = Math.round(
      quiz_score * 0.5 + evidence_score * 0.3 + self_score * 0.2,
    );

    const final_proficiency = getProficiency(total_score);
    const is_verified = skill.quiz_passed || documents.length > 0;

    // Save or update score
    const existingScore = await ExpertiseScore.findOne({
      user_id: req.user.id,
      skill_name,
    });

    let savedScore;
    if (existingScore) {
      existingScore.quiz_score = quiz_score;
      existingScore.evidence_score = evidence_score;
      existingScore.self_score = self_score;
      existingScore.total_score = total_score;
      existingScore.final_proficiency = final_proficiency;
      existingScore.is_verified = is_verified;
      existingScore.calculated_at = new Date();
      savedScore = await existingScore.save();
    } else {
      savedScore = await ExpertiseScore.create({
        user_id: req.user.id,
        user_email: req.user.email,
        skill_name,
        category_name: skill.category_name,
        quiz_score,
        evidence_score,
        self_score,
        total_score,
        final_proficiency,
        is_verified,
        calculated_at: new Date(),
      });
    }

    res.status(200).json({
      message: "Score calculated successfully!",
      score: savedScore,
      breakdown: {
        quiz: `${quiz_score} × 50% = ${Math.round(quiz_score * 0.5)}`,
        evidence: `${evidence_score} × 30% = ${Math.round(evidence_score * 0.3)}`,
        self: `${self_score} × 20% = ${Math.round(self_score * 0.2)}`,
        total: total_score,
        proficiency: final_proficiency,
      },
    });
  } catch (err) {
    console.error("Score calculation error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// CALCULATE all skills at once
router.post("/calculate-all", authMiddleware, async (req, res) => {
  try {
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({
        message: "No expertise profile found!",
      });
    }

    const scores = [];

    for (const skill of profile.skills) {
      // Quiz score
      const quiz_score = skill.quiz_score || 0;

      // Evidence score
      const documents = await Document.find({
        user_id: req.user.id,
        skill_name: skill.skill_name,
        verification_status: "verified",
      });

      const evidence_score = Math.min(
        documents.reduce((sum, doc) => sum + doc.evidence_score, 0),
        100,
      );

      // Self score
      const self_score = getSelfScore(skill.proficiency_level);

      // Total score
      const total_score = Math.round(
        quiz_score * 0.5 + evidence_score * 0.3 + self_score * 0.2,
      );

      const final_proficiency = getProficiency(total_score);
      const is_verified = skill.quiz_passed || documents.length > 0;

      // Save score
      const existing = await ExpertiseScore.findOne({
        user_id: req.user.id,
        skill_name: skill.skill_name,
      });

      if (existing) {
        existing.quiz_score = quiz_score;
        existing.evidence_score = evidence_score;
        existing.self_score = self_score;
        existing.total_score = total_score;
        existing.final_proficiency = final_proficiency;
        existing.is_verified = is_verified;
        existing.calculated_at = new Date();
        await existing.save();
        scores.push(existing);
      } else {
        const newScore = await ExpertiseScore.create({
          user_id: req.user.id,
          user_email: req.user.email,
          skill_name: skill.skill_name,
          category_name: skill.category_name,
          quiz_score,
          evidence_score,
          self_score,
          total_score,
          final_proficiency,
          is_verified,
        });
        scores.push(newScore);
      }
    }

    res.status(200).json({
      message: `Scores calculated for ${scores.length} skills!`,
      scores,
    });
  } catch (err) {
    console.error("Calculate all error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET my scores
router.get("/my-scores", authMiddleware, async (req, res) => {
  try {
    const scores = await ExpertiseScore.find({
      user_id: req.user.id,
    }).sort({ total_score: -1 });

    res.status(200).json({
      message: "Scores fetched!",
      scores,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET all scores (TNP Officer only)
router.get("/all-scores", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "Access denied!" });
    }

    const scores = await ExpertiseScore.find().sort({ total_score: -1 });

    res.status(200).json({
      message: "All scores fetched!",
      scores,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
