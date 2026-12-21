const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const OTP = require("../models/OTP");

// Allowed college email domains
const ALLOWED_DOMAINS = [
  "gmail.com", // for testing
  "ptuniv.edu.in", // replace with your college domain
  "college.edu.in",
];

// Generate 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

router.post("/register", async (req, res) => {
  const { full_name, email, password, role } = req.body;

  // Validation
  if (!full_name || !email || !password || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const allowedRoles = ["student", "faculty", "tnp_officer", "recruiter"];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  // Domain validation
  const emailDomain = email.split("@")[1];
  if (!ALLOWED_DOMAINS.includes(emailDomain)) {
    return res.status(400).json({
      message: `Only institutional emails allowed!`,
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters",
    });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user with isVerified as false
    const newUser = new User({
      full_name,
      email,
      password: hashedPassword,
      role,
      isVerified: false,
    });

    await newUser.save();

    // Generate and send OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    try {
      // Delete old OTPs for this email if any
      await OTP.deleteMany({ email });

      // Save new OTP to database
      const newOTP = new OTP({ email, otp, expiresAt });
      await newOTP.save();

      // Log OTP to console and debug file
      const fs = require("fs");
      const path = require("path");
      const debugFilePath = path.join(__dirname, "../../otp_debug.txt");
      const logMessage = `[${new Date().toISOString()}] REGISTRATION - Email: ${email} | OTP: ${otp}\n`;
      fs.appendFileSync(debugFilePath, logMessage);
      console.log(`\n========================================\n[DEV OTP] Registration for ${email} | OTP: ${otp}\n========================================\n`);
    } catch (otpDbErr) {
      console.error("OTP Database Error:", otpDbErr);
      // We continue because the user is already saved
    }

    // Send OTP email
    try {
      await transporter.sendMail({
        from: `"Secwa Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Your OTP - Secwa Placement Management Platform",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #1d4ed8;">Secwa Placement Management Platform</h2>
            <p>Welcome! Your One Time Password (OTP) is:</p>
            <h1 style="color: #1d4ed8; letter-spacing: 5px;">${otp}</h1>
            <p>This OTP is valid for <strong>10 minutes</strong> only.</p>
            <p>Do not share this OTP with anyone.</p>
            <p style="color: #666; font-size: 12px;">If you did not register, please ignore this email.</p>
          </div>
        `,
      });
    } catch (mailErr) {
      console.error("Mail sending failed:", mailErr);
      // We still registered the user, but couldn't send OTP. Return OTP in response in dev mode
      return res.status(201).json({
        message: "User registered but failed to send OTP email. (DEV MODE: Check otp_debug.txt or console)",
        email: newUser.email,
        role: newUser.role,
        otp: otp, // Return OTP in response so frontend can show/pre-fill it!
        otpError: true
      });
    }

    res.status(201).json({
      message: "Registration successful! Please verify your email with OTP.",
      email: newUser.email,
      role: newUser.role,
      otp: otp, // Return OTP for easy testing
    });
  } catch (err) {
    console.error("FULL REGISTRATION ERROR OBJECT:", err);
    console.error("Error Name:", err.name);
    console.error("Error Message:", err.message);
    console.error("Error Stack:", err.stack);
    res.status(500).json({ 
      message: "Server error. Try again.",
      debug: process.env.NODE_ENV === 'development' ? err.message : undefined 
    });
  }
});

module.exports = router;
