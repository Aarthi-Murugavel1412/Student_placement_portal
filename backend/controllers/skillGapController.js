// backend/controllers/skillGapController.js
const SkillGap = require("../models/SkillGap");

// Job role requirements map (can be moved to DB later)
const jobRequirements = {
  "Software Engineer": {
    DSA: 8,
    OOP: 8,
    DBMS: 7,
    OS: 6,
    Networking: 5,
    WebDev: 7,
  },
  "Data Analyst": {
    Python: 8,
    SQL: 9,
    Statistics: 8,
    ML: 6,
    Visualization: 7,
    Excel: 7,
  },
  "Full Stack Developer": {
    React: 8,
    NodeJS: 8,
    MongoDB: 7,
    REST: 8,
    CSS: 6,
    Git: 7,
  },
  "Cloud Engineer": {
    AWS: 8,
    Linux: 7,
    Networking: 8,
    Docker: 7,
    Python: 6,
    Security: 6,
  },
};

// POST /api/skillgap/analyze
const analyzeGap = async (req, res) => {
  try {
    const { studentId, jobRole, currentSkills } = req.body;
    // currentSkills: { DSA: 5, OOP: 7, DBMS: 4, ... }

    const requirements = jobRequirements[jobRole];
    if (!requirements)
      return res.status(400).json({ message: "Unknown job role" });

    const skills = Object.keys(requirements).map((skillName) => {
      const required = requirements[skillName];
      const current = currentSkills[skillName] ?? 0;
      const gap = Math.max(0, required - current);
      return { skillName, required, current, gap };
    });

    const overallGapScore = parseFloat(
      (skills.reduce((sum, s) => sum + s.gap, 0) / skills.length).toFixed(2),
    );

    const result = await SkillGap.create({
      studentId,
      jobRole,
      skills,
      overallGapScore,
    });
    res.status(201).json({ message: "Skill gap analyzed", data: result });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/skillgap/:studentId
const getGapReport = async (req, res) => {
  try {
    const gaps = await SkillGap.find({ studentId: req.params.studentId }).sort({
      analyzedAt: -1,
    });
    res.status(200).json(gaps);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/skillgap/roles
const getJobRoles = async (req, res) => {
  res.json(Object.keys(jobRequirements));
};

module.exports = { analyzeGap, getGapReport, getJobRoles };
