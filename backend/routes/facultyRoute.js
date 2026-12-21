const express = require("express");
const router = express.Router();
const FacultyProfile = require("../models/FacultyProfile");
const { authMiddleware } = require("../middleware/authMiddleware");

// CREATE profile
router.post("/profile", authMiddleware, async (req, res) => {
  const { full_name, phone, department, subjects_teaching, experience } =
    req.body;

  try {
    const existing = await FacultyProfile.findOne({ user_id: req.user.id });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Profile already exists! Use edit instead." });
    }

    const profile = new FacultyProfile({
      user_id: req.user.id,
      full_name,
      phone,
      department,
      subjects_teaching,
      experience,
    });

    await profile.save();

    res.status(201).json({
      message: "Faculty profile created successfully!",
      profile,
    });
  } catch (err) {
    console.error("Faculty profile error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const profile = await FacultyProfile.findOne({ user_id: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json({ message: "Profile fetched!", profile });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// EDIT profile
router.put("/profile", authMiddleware, async (req, res) => {
  const { full_name, phone, department, subjects_teaching, experience } =
    req.body;

  try {
    const profile = await FacultyProfile.findOneAndUpdate(
      { user_id: req.user.id },
      {
        full_name,
        phone,
        department,
        subjects_teaching,
        experience,
        updated_at: Date.now(),
      },
      { new: true },
    );

    if (!profile) {
      return res
        .status(404)
        .json({ message: "Profile not found! Create first." });
    }

    res.status(200).json({
      message: "Profile updated successfully!",
      profile,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
