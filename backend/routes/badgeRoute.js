const express = require("express");
const router = express.Router();
const Badge = require("../models/Badge");
const ExpertiseProfile = require("../models/ExpertiseProfile");
const Document = require("../models/Document");
const { authMiddleware } = require("../middleware/authMiddleware");

// Badge definitions
const getBadgeInfo = (proficiency, quiz_score, is_certified) => {
  const badges = [];

  // Proficiency badge
  switch (proficiency) {
    case "Expert":
      badges.push({
        badge_type: "expert",
        badge_label: "Expert",
        badge_icon: "🔴",
      });
      break;
    case "Advanced":
      badges.push({
        badge_type: "advanced",
        badge_label: "Advanced",
        badge_icon: "🟠",
      });
      break;
    case "Intermediate":
      badges.push({
        badge_type: "intermediate",
        badge_label: "Intermediate",
        badge_icon: "🟡",
      });
      break;
    case "Beginner":
      badges.push({
        badge_type: "beginner",
        badge_label: "Beginner",
        badge_icon: "🟢",
      });
      break;
  }

  // Quiz verified badge
  if (quiz_score >= 60) {
    badges.push({
      badge_type: "quiz_verified",
      badge_label: "Quiz Verified",
      badge_icon: "✅",
    });
  }

  // Certified badge
  if (is_certified) {
    badges.push({
      badge_type: "certified",
      badge_label: "Certified",
      badge_icon: "🏆",
    });
  }

  return badges;
};

// GENERATE badges for all skills
router.post("/generate", authMiddleware, async (req, res) => {
  try {
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({
        message: "No expertise profile found!",
      });
    }

    // Delete old badges
    await Badge.deleteMany({ user_id: req.user.id });

    const newBadges = [];

    for (const skill of profile.skills) {
      // Get verified documents
      const verifiedDocs = await Document.find({
        user_id: req.user.id,
        skill_name: skill.skill_name,
        verification_status: "verified",
      });

      const badgeInfos = getBadgeInfo(
        skill.actual_proficiency || skill.proficiency_level,
        skill.quiz_score || 0,
        skill.is_certified || verifiedDocs.length > 0,
      );

      for (const info of badgeInfos) {
        newBadges.push({
          user_id: req.user.id,
          user_email: req.user.email,
          skill_name: skill.skill_name,
          category_name: skill.category_name,
          badge_type: info.badge_type,
          badge_label: info.badge_label,
          badge_icon: info.badge_icon,
          proficiency_level:
            skill.actual_proficiency || skill.proficiency_level,
          quiz_score: skill.quiz_score || 0,
          is_verified: skill.verified || false,
        });
      }

      // Document verified badge
      if (verifiedDocs.length > 0) {
        newBadges.push({
          user_id: req.user.id,
          user_email: req.user.email,
          skill_name: skill.skill_name,
          category_name: skill.category_name,
          badge_type: "document_verified",
          badge_label: "Document Verified",
          badge_icon: "📄",
          proficiency_level:
            skill.actual_proficiency || skill.proficiency_level,
          quiz_score: skill.quiz_score || 0,
          is_verified: true,
        });
      }
    }

    // Save all badges
    await Badge.insertMany(newBadges);

    res.status(200).json({
      message: `${newBadges.length} badges generated!`,
      badges: newBadges,
    });
  } catch (err) {
    console.error("Badge generation error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET my badges
router.get("/my-badges", authMiddleware, async (req, res) => {
  try {
    const badges = await Badge.find({
      user_id: req.user.id,
    }).sort({ earned_at: -1 });

    // Group by skill
    const grouped = {};
    badges.forEach((badge) => {
      if (!grouped[badge.skill_name]) {
        grouped[badge.skill_name] = {
          skill_name: badge.skill_name,
          category_name: badge.category_name,
          badges: [],
        };
      }
      grouped[badge.skill_name].badges.push(badge);
    });

    res.status(200).json({
      message: "Badges fetched!",
      total_badges: badges.length,
      grouped_badges: Object.values(grouped),
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET all badges (TNP Officer)
router.get("/all-badges", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "Access denied!" });
    }

    const badges = await Badge.find().sort({ earned_at: -1 });

    // Group by user
    const grouped = {};
    badges.forEach((badge) => {
      if (!grouped[badge.user_email]) {
        grouped[badge.user_email] = {
          user_email: badge.user_email,
          total_badges: 0,
          badges: [],
        };
      }
      grouped[badge.user_email].badges.push(badge);
      grouped[badge.user_email].total_badges++;
    });

    res.status(200).json({
      message: "All badges fetched!",
      grouped_badges: Object.values(grouped),
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
