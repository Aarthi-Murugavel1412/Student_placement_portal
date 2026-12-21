const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const Invite = require("../models/Invite");
const User = require("../models/User");
const { authMiddleware } = require("../middleware/authMiddleware");

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// GENERATE INVITE (TNP Officer only)
router.post("/generate", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res
        .status(403)
        .json({ message: "Only TNP Officers can send invites!" });
    }

    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({ message: "Email and role are required!" });
    }

    if (!["faculty", "tnp_officer", "recruiter"].includes(role)) {
      return res.status(400).json({ message: "Invalid role!" });
    }

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already registered!" });
    }

    // Delete old unused invites for this email
    await Invite.deleteMany({ email, is_used: false });

    // Generate secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Save invite
    const invite = new Invite({
      email,
      role,
      token,
      invited_by: req.user.id,
      expires_at,
    });

    await invite.save();

    // Send invite email
    const inviteLink = `http://localhost:3000/accept-invite?token=${token}`;

    transporter
      .sendMail({
        from: `"Secwa Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "You are invited - Secwa Placement Platform",
        html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #1d4ed8;">Secwa Placement Management Platform</h2>
          <p>You have been invited to join as <strong>${role}</strong>.</p>
          <p>Click the link below to set up your account:</p>
          <a href="${inviteLink}"
            style="background:#1d4ed8;color:white;padding:10px 20px;
            border-radius:8px;text-decoration:none;display:inline-block;margin:10px 0">
            Accept Invitation
          </a>
          <p style="color:red;">This link expires in <strong>24 hours</strong>.</p>
          <p>If you did not expect this, ignore this email.</p>
        </div>
      `,
      })
      .then(() => {
        console.log(`Invite sent to ${email}`);
      })
      .catch((err) => {
        console.error("Email error:", err.message);
      });

    res.status(201).json({
      message: `Invite sent to ${email}!`,
      invite_link: inviteLink, // shown in UI for testing
    });
  } catch (err) {
    console.error("Invite error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// VERIFY INVITE TOKEN
router.get("/verify/:token", async (req, res) => {
  try {
    const invite = await Invite.findOne({ token: req.params.token });

    if (!invite) {
      return res.status(404).json({ message: "Invalid invite link!" });
    }

    if (invite.is_used) {
      return res.status(400).json({ message: "Invite link already used!" });
    }

    if (new Date() > new Date(invite.expires_at)) {
      return res.status(400).json({ message: "Invite link expired!" });
    }

    res.status(200).json({
      message: "Valid invite!",
      email: invite.email,
      role: invite.role,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ACCEPT INVITE — set password and create account
router.post("/accept", async (req, res) => {
  const { token, full_name, password } = req.body;

  try {
    const invite = await Invite.findOne({ token });

    if (!invite) {
      return res.status(404).json({ message: "Invalid invite link!" });
    }

    if (invite.is_used) {
      return res.status(400).json({ message: "Invite already used!" });
    }

    if (new Date() > new Date(invite.expires_at)) {
      return res.status(400).json({ message: "Invite link expired!" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    // Create user with pre-assigned role
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      full_name,
      email: invite.email,
      password: hashedPassword,
      role: invite.role, // role comes from invite — cannot be changed!
    });

    await newUser.save();

    // Mark invite as used
    invite.is_used = true;
    await invite.save();

    res.status(201).json({
      message: `Account created as ${invite.role}! You can now login.`,
    });
  } catch (err) {
    console.error("Accept invite error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET all invites (TNP Officer only)
router.get("/all", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "Access denied!" });
    }

    const invites = await Invite.find().sort({ created_at: -1 });

    res.status(200).json({ message: "Invites fetched!", invites });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
