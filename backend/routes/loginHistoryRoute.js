const express = require("express");
const router = express.Router();
const LoginHistory = require("../models/LoginHistory");
const { authMiddleware } = require("../middleware/authMiddleware");

// GET my login history
router.get("/my-history", authMiddleware, async (req, res) => {
  try {
    const history = await LoginHistory.find({
      user_id: req.user.id,
    })
      .sort({ login_time: -1 })
      .limit(20);

    res.status(200).json({
      message: "Login history fetched!",
      history,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET all login history (TNP Officer only)
router.get("/all-history", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res
        .status(403)
        .json({ message: "Access denied! TNP Officers only." });
    }

    const history = await LoginHistory.find()
      .sort({ login_time: -1 })
      .limit(100);

    res.status(200).json({
      message: "All login history fetched!",
      history,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET failed login attempts (TNP Officer only)
router.get("/failed-attempts", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "Access denied!" });
    }

    const failed = await LoginHistory.find({ status: "failed" })
      .sort({ login_time: -1 })
      .limit(50);

    res.status(200).json({
      message: "Failed login attempts",
      failed,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// LOGOUT — update logout time
router.post("/logout", authMiddleware, async (req, res) => {
  try {
    // Find latest login record
    const lastLogin = await LoginHistory.findOne({
      user_id: req.user.id,
      logout_time: null,
    }).sort({ login_time: -1 });

    if (lastLogin) {
      lastLogin.logout_time = new Date();
      await lastLogin.save();
    }

    res.status(200).json({ message: "Logged out successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
