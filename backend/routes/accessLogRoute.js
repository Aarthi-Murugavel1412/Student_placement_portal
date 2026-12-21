const express = require("express");
const router = express.Router();
const AccessLog = require("../models/AccessLog");
const { authMiddleware } = require("../middleware/authMiddleware");

// GET my own logs
router.get("/my-logs", authMiddleware, async (req, res) => {
  try {
    const logs = await AccessLog.find({ user_id: req.user.id })
      .sort({ accessed_at: -1 })
      .limit(50);

    res.status(200).json({
      message: "Your activity logs",
      logs,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET all logs (TNP Officer only)
router.get("/all-logs", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res
        .status(403)
        .json({ message: "Access denied! TNP Officers only." });
    }

    const logs = await AccessLog.find().sort({ accessed_at: -1 }).limit(100);

    res.status(200).json({
      message: "All activity logs",
      logs,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
