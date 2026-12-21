const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const PasswordReset = require("../models/PasswordReset");

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// STEP 1: Request password reset
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required!" });
  }

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "No account found with this email!" });
    }

    // Delete old reset tokens for this email
    await PasswordReset.deleteMany({ email });

    // Generate reset token
    const token = crypto.randomBytes(32).toString("hex");
    const expires_at = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Save to database
    const resetRecord = new PasswordReset({
      user_id: user._id,
      email,
      token,
      expires_at,
    });

    await resetRecord.save();

    // Send reset email
    const resetLink = `http://localhost:3000/reset-password?token=${token}`;

    // Send response immediately
    res.status(200).json({
      message: "Password reset link sent to your email!",
      reset_link: resetLink, // shown for testing
    });

    // Send email in background
    transporter
      .sendMail({
        from: `"Secwa Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Reset Your Password - Secwa Platform",
        html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #1d4ed8;">Secwa Placement Management Platform</h2>
          <p>Hello ${user.full_name},</p>
          <p>We received a request to reset your password.</p>
          <p>Click the button below to reset your password:</p>
          <a href="${resetLink}"
            style="background:#1d4ed8;color:white;padding:12px 24px;
            border-radius:8px;text-decoration:none;display:inline-block;margin:10px 0">
            Reset Password
          </a>
          <p style="color:red;">
            This link expires in <strong>30 minutes</strong>.
          </p>
          <p>If you did not request this, ignore this email.</p>
          <p>Your password will not change until you click the link.</p>
        </div>
      `,
      })
      .then(() => {
        console.log(`Password reset email sent to ${email}`);
      })
      .catch((err) => {
        console.error("Email error:", err.message);
      });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// STEP 2: Verify reset token
router.get("/verify-reset/:token", async (req, res) => {
  try {
    const resetRecord = await PasswordReset.findOne({
      token: req.params.token,
    });

    if (!resetRecord) {
      return res.status(404).json({ message: "Invalid reset link!" });
    }

    if (resetRecord.is_used) {
      return res.status(400).json({ message: "Reset link already used!" });
    }

    if (new Date() > new Date(resetRecord.expires_at)) {
      return res
        .status(400)
        .json({ message: "Reset link expired! Request a new one." });
    }

    res.status(200).json({
      message: "Valid reset link!",
      email: resetRecord.email,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// STEP 3: Reset password
router.post("/reset-password", async (req, res) => {
  const { token, new_password, confirm_password } = req.body;

  if (!token || !new_password || !confirm_password) {
    return res.status(400).json({ message: "All fields are required!" });
  }

  if (new_password !== confirm_password) {
    return res.status(400).json({ message: "Passwords do not match!" });
  }

  if (new_password.length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters!" });
  }

  try {
    const resetRecord = await PasswordReset.findOne({ token });

    if (!resetRecord) {
      return res.status(404).json({ message: "Invalid reset link!" });
    }

    if (resetRecord.is_used) {
      return res.status(400).json({ message: "Reset link already used!" });
    }

    if (new Date() > new Date(resetRecord.expires_at)) {
      return res
        .status(400)
        .json({ message: "Reset link expired! Request a new one." });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(new_password, 12);

    // Update user password
    await User.findByIdAndUpdate(resetRecord.user_id, {
      password: hashedPassword,
    });

    // Mark token as used
    resetRecord.is_used = true;
    await resetRecord.save();

    res.status(200).json({
      message: "Password reset successfully! You can now login.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
