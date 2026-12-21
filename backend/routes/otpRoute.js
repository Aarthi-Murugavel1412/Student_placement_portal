const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const OTP = require("../models/OTP");
const User = require("../models/User");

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

// SEND OTP
router.post("/send-otp", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found. Please register first." });
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete old OTPs for this email
    await OTP.deleteMany({ email });

    // Save new OTP to database
    const newOTP = new OTP({ email, otp, expiresAt });
    await newOTP.save();

    // Log OTP to console and debug file
    const fs = require("fs");
    const path = require("path");
    const debugFilePath = path.join(__dirname, "../../otp_debug.txt");
    const logMessage = `[${new Date().toISOString()}] SEND_OTP - Email: ${email} | OTP: ${otp}\n`;
    fs.appendFileSync(debugFilePath, logMessage);
    console.log(`\n========================================\n[DEV OTP] Send OTP for ${email} | OTP: ${otp}\n========================================\n`);

    // Send OTP email
    try {
      await transporter.sendMail({
        from: `"Secwa Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Your OTP - Secwa Placement Management Platform",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #1d4ed8;">Secwa Placement Management Platform</h2>
            <p>Your One Time Password (OTP) is:</p>
            <h1 style="color: #1d4ed8; letter-spacing: 5px;">${otp}</h1>
            <p>This OTP is valid for <strong>10 minutes</strong> only.</p>
            <p>Do not share this OTP with anyone.</p>
          </div>
        `,
      });
      res.status(200).json({ message: "OTP sent successfully to your email!", otp });
    } catch (mailErr) {
      console.error("Mail sending failed:", mailErr);
      res.status(200).json({
        message: "OTP generated successfully (DEV MODE: Check otp_debug.txt or console)",
        otp,
        otpError: true
      });
    }
  } catch (err) {
    console.error("OTP send error:", err);
    res.status(500).json({ message: "Failed to send OTP. Try again." });
  }
});

// VERIFY OTP
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  try {
    // Find OTP in database
    const otpRecord = await OTP.findOne({ email });

    if (!otpRecord) {
      return res
        .status(400)
        .json({ message: "OTP not found. Please request a new one." });
    }

    // Check if OTP is expired
    if (new Date() > new Date(otpRecord.expiresAt)) {
      await OTP.deleteMany({ email });
      return res
        .status(400)
        .json({ message: "OTP expired. Please request a new one." });
    }

    // Check if OTP matches
    if (otpRecord.otp !== otp) {
      return res
        .status(400)
        .json({ message: "Invalid OTP. Please try again." });
    }

    // Mark OTP as verified
    otpRecord.isVerified = true;
    await otpRecord.save();

    // Mark user as verified
    await User.findOneAndUpdate({ email }, { isVerified: true });

    // Delete OTP after verification
    await OTP.deleteMany({ email });

    res
      .status(200)
      .json({ message: "OTP verified successfully! You can now login." });
  } catch (err) {
    console.error("OTP verify error:", err);
    res.status(500).json({ message: "Server error. Try again." });
  }
});

// RESEND OTP
router.post("/resend-otp", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    // Generate new OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Delete old OTPs
    await OTP.deleteMany({ email });

    // Save new OTP
    const newOTP = new OTP({ email, otp, expiresAt });
    await newOTP.save();

    // Log OTP to console and debug file
    const fs = require("fs");
    const path = require("path");
    const debugFilePath = path.join(__dirname, "../../otp_debug.txt");
    const logMessage = `[${new Date().toISOString()}] RESEND_OTP - Email: ${email} | OTP: ${otp}\n`;
    fs.appendFileSync(debugFilePath, logMessage);
    console.log(`\n========================================\n[DEV OTP] Resend OTP for ${email} | OTP: ${otp}\n========================================\n`);

    // Send email
    try {
      await transporter.sendMail({
        from: `"Secwa Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Resend OTP - Secwa Placement Management Platform",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #1d4ed8;">Secwa Placement Management Platform</h2>
            <p>Your new OTP is:</p>
            <h1 style="color: #1d4ed8; letter-spacing: 5px;">${otp}</h1>
            <p>This OTP is valid for <strong>10 minutes</strong> only.</p>
          </div>
        `,
      });
      res.status(200).json({ message: "New OTP sent successfully!", otp });
    } catch (mailErr) {
      console.error("Mail sending failed:", mailErr);
      res.status(200).json({
        message: "New OTP generated successfully (DEV MODE: Check otp_debug.txt or console)",
        otp,
        otpError: true
      });
    }
  } catch (err) {
    console.error("Resend OTP error:", err);
    res.status(500).json({ message: "Failed to resend OTP." });
  }
});

module.exports = router;
