const express = require("express");
const router = express.Router();
const ModificationHistory = require("../models/ModificationHistory");
const { authMiddleware } = require("../middleware/authMiddleware");

// GET my modification history
router.get("/my-modifications", authMiddleware, async (req, res) => {
  try {
    const history = await ModificationHistory.find({
      user_id: req.user.id,
    })
      .sort({ modified_at: -1 })
      .limit(50);

    res.status(200).json({
      message: "Your modification history",
      history,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET all modifications (TNP Officer only)
router.get("/all-modifications", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res
        .status(403)
        .json({ message: "Access denied! TNP Officers only." });
    }

    const history = await ModificationHistory.find()
      .sort({ modified_at: -1 })
      .limit(100);

    res.status(200).json({
      message: "All modification history",
      history,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
