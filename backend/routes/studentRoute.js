const express = require("express");
const router = express.Router();
const { mongoose: StudentProfile } = require("../models/StudentProfile");
const { authMiddleware } = require("../middleware/authMiddleware");
const logAction = require("../middleware/logMiddleware");
const trackModification = require("../middleware/modificationMiddleware");

// CREATE profile
router.post(
  "/profile",
  authMiddleware,
  logAction("CREATED_PROFILE", "Student created their profile"),
  trackModification("STUDENT_PROFILE", "CREATED"),
  async (req, res) => {
    console.log("PROFILE CREATE REQUEST RECEIVED:", req.body);
    const {
      full_name,
      phone,
      address,
      aadhar_number,
      bank_account,
      cgpa,
      ai_lab_score,
      department,
      arrears,
    } = req.body;

    if (!department) {
      return res.status(400).json({ message: "Department is required" });
    }

    try {
      const existing = await StudentProfile.findOne({ user_id: req.user.id });
      if (existing) {
        return res
          .status(400)
          .json({ message: "Profile already exists! Use edit instead." });
      }

      const profile = new StudentProfile({
        user_id: req.user.id,
        full_name,
        phone,
        address,
        aadhar_number,
        bank_account,
        cgpa,
        ai_lab_score,
        department,
        arrears: arrears || 0,
      });

      await profile.save();

      res.status(201).json({
        message: "Student profile saved with encryption!",
        note: "Sensitive data is encrypted in database",
      });
    } catch (err) {
      console.error("Profile save error:", err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// GET profile
router.get(
  "/profile",
  authMiddleware,
  logAction("VIEWED_PROFILE", "Student viewed their sensitive profile data"),
  async (req, res) => {
    try {
      const profile = await StudentProfile.findOne({ user_id: req.user.id });

      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      res.status(200).json({
        message: "Profile fetched successfully!",
        profile: profile.getDecrypted(),
      });
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  },
);

// EDIT profile
router.put(
  "/profile",
  authMiddleware,
  logAction("EDITED_PROFILE", "Student edited their sensitive profile data"),
  trackModification("STUDENT_PROFILE", "UPDATED"),
  async (req, res) => {
    console.log("PROFILE UPDATE REQUEST RECEIVED:", req.body);
    const {
      full_name,
      phone,
      address,
      aadhar_number,
      bank_account,
      cgpa,
      department,
      arrears,
    } = req.body;

    try {
      const profile = await StudentProfile.findOne({ user_id: req.user.id });

      if (!profile) {
        return res
          .status(404)
          .json({ message: "Profile not found! Create first." });
      }

      // Store old data before update
      req.oldData = profile.getDecrypted();

      profile.full_name = full_name;
      profile.phone = phone;
      profile.address = address;
      profile.aadhar_number = aadhar_number;
      profile.bank_account = bank_account;
      profile.cgpa = cgpa;
      profile.ai_lab_score = ai_lab_score;
      profile.department = department;
      profile.arrears = arrears || 0;
      profile.updated_at = Date.now();

      await profile.save();

      res.status(200).json({
        message: "Profile updated successfully!",
        note: "Sensitive data re-encrypted!",
      });
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  },
);

// GET eligible students with exactly one arrear
router.get("/eligible-candidates", authMiddleware, async (req, res) => {
  try {
    // Check if user is TNP or Faculty
    const User = require("../models/User");
    const user = await User.findById(req.user.id);

    if (!["tnp_officer", "faculty"].includes(user.role)) {
      return res
        .status(403)
        .json({
          message: "Access denied. TNP officer or Faculty role required.",
        });
    }

    const { department } = req.query;

    // Build filter query
    const filterQuery = { arrears: 1 };
    if (department) {
      filterQuery.department = department;
    }

    // Find all students with exactly one arrear
    const eligibleStudents = await StudentProfile.find(filterQuery).populate(
      "user_id",
      "full_name email",
    );

    // Decrypt and organize data
    const students = eligibleStudents.map((profile) => {
      const decrypted = profile.getDecrypted();
      return {
        student_id: profile.user_id._id,
        name: profile.user_id.full_name,
        email: profile.user_id.email,
        department: profile.department,
        arrears: profile.arrears,
        cgpa: decrypted.cgpa,
        phone: decrypted.phone,
      };
    });

    // Group by department
    const groupedByDept = {
      CSE: students.filter((s) => s.department === "CSE"),
      ECE: students.filter((s) => s.department === "ECE"),
      ME: students.filter((s) => s.department === "ME"),
    };

    res.status(200).json({
      message: "Eligible candidates fetched successfully!",
      filters: { arrears: 1, department: department || "All" },
      total: students.length,
      students,
      grouped: groupedByDept,
      departmentCounts: {
        CSE: groupedByDept.CSE.length,
        ECE: groupedByDept.ECE.length,
        ME: groupedByDept.ME.length,
      },
    });
  } catch (err) {
    console.error("Eligible students fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
