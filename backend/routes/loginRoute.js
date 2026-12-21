const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const LoginHistory = require("../models/LoginHistory");
const mongoose = require("mongoose");

router.post("/login", async (req, res) => {
  console.log("LOGIN REQUEST RECEIVED FOR:", req.body.email);
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });

    // Track failed login attempt
    if (!user) {
      await LoginHistory.create({
        user_id: new mongoose.Types.ObjectId(),
        user_email: email,
        user_role: "unknown",
        status: "failed",
        ip_address: req.ip,
        device_info: req.headers["user-agent"],
      });
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    // Track failed password attempt
    if (!isMatch) {
      await LoginHistory.create({
        user_id: user._id,
        user_email: email,
        user_role: user.role,
        status: "failed",
        ip_address: req.ip,
        device_info: req.headers["user-agent"],
      });
      return res.status(400).json({ message: "Invalid email or password" });
    }

    /* 
    // Check if user is verified (Removing as per user request: OTP for new users only)
    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email with OTP before logging in",
        email: user.email,
      });
    }
    */

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Track successful login
    await LoginHistory.create({
      user_id: user._id,
      user_email: user.email,
      user_role: user.role,
      status: "success",
      ip_address: req.ip,
      device_info: req.headers["user-agent"],
    });

    res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error. Try again." });
  }
});

// LOGOUT
router.post("/logout", (req, res) => {
  res.status(200).json({ message: "Logged out successfully!" });
});

module.exports = router;
