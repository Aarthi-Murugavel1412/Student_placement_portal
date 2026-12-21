const express = require("express");
const router = express.Router();
const RecruiterProfile = require("../models/RecruiterProfile");
const ExpertiseScore = require("../models/ExpertiseScore");
const User = require("../models/User");
const { authMiddleware } = require("../middleware/authMiddleware");

// CREATE profile
router.post("/profile", authMiddleware, async (req, res) => {
  const { full_name, phone, company, position, experience, skills } = req.body;

  try {
    const existing = await RecruiterProfile.findOne({ user_id: req.user.id });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Profile already exists! Use edit instead." });
    }

    const profile = new RecruiterProfile({
      user_id: req.user.id,
      full_name,
      phone,
      company,
      position,
      experience,
      skills: skills || [],
    });

    await profile.save();

    res.status(201).json({
      message: "Recruiter profile created successfully!",
      profile,
    });
  } catch (err) {
    console.error("Recruiter profile error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const profile = await RecruiterProfile.findOne({ user_id: req.user.id });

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
  const { full_name, phone, company, position, experience, skills } = req.body;

  try {
    const profile = await RecruiterProfile.findOneAndUpdate(
      { user_id: req.user.id },
      {
        full_name,
        phone,
        company,
        position,
        experience,
        skills: skills || [],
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

// GET students for recruitment based on skills in Big Data Analytics, IoT, Cloud Computing
router.get("/students", authMiddleware, async (req, res) => {
  try {
    // Check if user is recruiter
    const user = await User.findById(req.user.id);
    if (user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Access denied. Recruiter role required." });
    }

    // Get recruiter's profile to see their target skills
    const recruiterProfile = await RecruiterProfile.findOne({ user_id: req.user.id });
    
    // Use recruiter's selected skills, or default
    let relevantSkills = recruiterProfile?.skills || [];
    if (relevantSkills.length === 0) {
      relevantSkills = ["Big Data Analytics", "IoT", "Cloud Computing"];
    }

    // 1. Find all student profiles that contain these skills (Enrolled students)
    const ExpertiseProfile = require("../models/ExpertiseProfile");
    const matchingProfiles = await ExpertiseProfile.find({
      "skills.skill_name": { $in: relevantSkills }
    }).populate("user_id", "full_name email");

    // 2. Get all scores for these skills to show proficiency if available
    const expertiseScores = await ExpertiseScore.find({
      skill_name: { $in: relevantSkills }
    });

    const studentMap = new Map();

    matchingProfiles.forEach((profile) => {
      if (!profile.user_id) return;
      const userId = profile.user_id._id.toString();
      
      // Filter only relevant skills for this student
      const studentRelevantSkills = profile.skills.filter(s => 
        relevantSkills.includes(s.skill_name)
      );

      if (!studentMap.has(userId)) {
        studentMap.set(userId, {
          user: profile.user_id,
          skills: [],
          totalScore: 0,
          skillCount: 0,
        });
      }

      const student = studentMap.get(userId);

      studentRelevantSkills.forEach(skill => {
        // Find if there's a calculated score for this skill
        const scoreEntry = expertiseScores.find(score => 
          score.user_id.toString() === userId && 
          score.skill_name === skill.skill_name
        );

        const skillData = {
          skill: skill.skill_name,
          proficiency: scoreEntry ? scoreEntry.final_proficiency : skill.proficiency_level,
          total_score: scoreEntry ? scoreEntry.total_score : (skill.quiz_score || 0),
          is_verified: scoreEntry ? scoreEntry.is_verified : (skill.verified || false),
        };

        student.skills.push(skillData);
        student.totalScore += skillData.total_score;
        student.skillCount += 1;
      });
    });

    // Convert to array and sort by average score (or enrollment date)
    const students = Array.from(studentMap.values())
      .map((student) => ({
        ...student,
        averageScore: student.skillCount > 0 ? student.totalScore / student.skillCount : 0,
      }))
      .sort((a, b) => b.averageScore - a.averageScore);

    res.status(200).json({
      message: "Students fetched successfully!",
      count: students.length,
      students,
    });
  } catch (err) {
    console.error("Error fetching students:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// HIRE student endpoint
router.post("/hire", authMiddleware, async (req, res) => {
  const { student_id, student_name, student_email, hired_skills } = req.body;

  if (!student_id || !student_name || !student_email) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    // Update recruiter profile with hired student
    const profile = await RecruiterProfile.findOneAndUpdate(
      { user_id: req.user.id },
      {
        $push: {
          hired_students: {
            student_id,
            student_name,
            student_email,
            hired_skills: hired_skills || [],
            hired_at: Date.now(),
          },
        },
      },
      { new: true },
    );

    if (!profile) {
      return res.status(404).json({ message: "Recruiter profile not found" });
    }

    res.status(200).json({
      message: "Student hired successfully!",
      profile,
    });
  } catch (err) {
    console.error("Hire error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
