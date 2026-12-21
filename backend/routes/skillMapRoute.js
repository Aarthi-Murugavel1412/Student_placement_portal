const express = require("express");
const router = express.Router();
const ExpertiseProfile = require("../models/ExpertiseProfile");
const ExpertiseScore = require("../models/ExpertiseScore");
const Category = require("../models/Category");
const { authMiddleware } = require("../middleware/authMiddleware");

// GET skill map for logged in user
router.get("/my-skillmap", authMiddleware, async (req, res) => {
  try {
    // Get expertise profile
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({
        message: "No expertise profile found!",
      });
    }

    // Get scores
    const scores = await ExpertiseScore.find({
      user_id: req.user.id,
    });

    // Get all categories
    const categories = await Category.find({ is_active: true });

    // Build skill map
    const skillMap = categories
      .map((cat) => {
        // Get skills for this category
        const categorySkills = profile.skills.filter(
          (s) => s.category_name === cat.name,
        );

        // Map skills with scores
        const mappedSkills = categorySkills.map((skill) => {
          const score = scores.find((s) => s.skill_name === skill.skill_name);

          return {
            skill_name: skill.skill_name,
            self_proficiency: skill.proficiency_level,
            actual_proficiency:
              skill.actual_proficiency || skill.proficiency_level,
            quiz_score: skill.quiz_score || 0,
            verified: skill.verified || false,
            total_score: score?.total_score || 0,
            is_certified: skill.is_certified || false,
            years_of_experience: skill.years_of_experience || 0,
          };
        });

        return {
          category: cat.name,
          icon: cat.icon,
          total_skills: mappedSkills.length,
          verified_skills: mappedSkills.filter((s) => s.verified).length,
          skills: mappedSkills,
        };
      })
      .filter((cat) => cat.total_skills > 0);

    res.status(200).json({
      message: "Skill map fetched!",
      skill_map: skillMap,
      summary: {
        total_skills: profile.skills.length,
        verified_skills: profile.skills.filter((s) => s.verified).length,
        categories_covered: skillMap.length,
      },
    });
  } catch (err) {
    console.error("Skill map error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET skill map for all students (TNP Officer)
router.get("/all-skillmaps", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "Access denied!" });
    }

    const profiles = await ExpertiseProfile.find().populate(
      "user_id",
      "full_name email role",
    );

    const skillMaps = profiles.map((profile) => ({
      user: profile.user_id,
      total_skills: profile.skills.length,
      verified_skills: profile.skills.filter((s) => s.verified).length,
      skills: profile.skills,
    }));

    res.status(200).json({
      message: "All skill maps fetched!",
      skill_maps: skillMaps,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE skill taxonomy in real-time after quiz
router.post("/update-taxonomy", authMiddleware, async (req, res) => {
  try {
    const { skill_name, quiz_score, actual_proficiency, verified } = req.body;

    // Update expertise profile
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found!" });
    }

    const skillIndex = profile.skills.findIndex(
      (s) => s.skill_name === skill_name,
    );

    if (skillIndex !== -1) {
      profile.skills[skillIndex].quiz_score = quiz_score;
      profile.skills[skillIndex].actual_proficiency = actual_proficiency;
      profile.skills[skillIndex].verified = verified;
      profile.skills[skillIndex].proficiency_level = actual_proficiency;
      profile.updated_at = Date.now();
      await profile.save();
    }

    // Update expertise score
    await ExpertiseScore.findOneAndUpdate(
      { user_id: req.user.id, skill_name },
      {
        quiz_score,
        final_proficiency: actual_proficiency,
        is_verified: verified,
        calculated_at: new Date(),
      },
      { upsert: true, new: true },
    );

    res.status(200).json({
      message: "Skill taxonomy updated in real-time!",
      skill_name,
      actual_proficiency,
      verified,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
