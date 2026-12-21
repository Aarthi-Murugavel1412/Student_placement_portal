// backend/controllers/skillVectorController.js
const SkillVector = require("../models/SkillVector");

// Cosine similarity formula
const cosineSimilarity = (a, b) => {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  if (magA === 0 || magB === 0) return 0;
  return dot / (magA * magB);
};

const jobTargets = {
  "Software Engineer": {
    skills: ["DSA", "OOP", "DBMS", "OS", "Networking", "WebDev"],
    target: [8, 8, 7, 6, 5, 7],
  },
  "Data Analyst": {
    skills: ["Python", "SQL", "Statistics", "ML", "Visualization", "Excel"],
    target: [8, 9, 8, 6, 7, 7],
  },
  "Full Stack Developer": {
    skills: ["React", "NodeJS", "MongoDB", "REST", "CSS", "Git"],
    target: [8, 8, 7, 8, 6, 7],
  },
  "Cloud Engineer": {
    skills: ["AWS", "Linux", "Networking", "Docker", "Python", "Security"],
    target: [8, 7, 8, 7, 6, 6],
  },
};

// POST /api/skillvector/record
const recordVector = async (req, res) => {
  try {
    const { studentId, jobRole, currentSkills } = req.body;
    const config = jobTargets[jobRole];
    if (!config) return res.status(400).json({ message: "Unknown job role" });

    const vector = config.skills.map((s) => currentSkills[s] ?? 0);
    const similarity = parseFloat(
      cosineSimilarity(vector, config.target).toFixed(4),
    );
    const readinessPercent = parseFloat((similarity * 100).toFixed(2));

    const record = await SkillVector.create({
      studentId,
      jobRole,
      vector,
      targetVector: config.target,
      skillNames: config.skills,
      cosineSimilarity: similarity,
      readinessPercent,
    });

    res.status(201).json({ message: "Vector recorded", data: record });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/skillvector/:studentId — get trend history
const getVectorHistory = async (req, res) => {
  try {
    const { jobRole } = req.query;
    const filter = { studentId: req.params.studentId };
    if (jobRole) filter.jobRole = jobRole;
    const data = await SkillVector.find(filter).sort({ recordedAt: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/skillvector/latest/:studentId
const getLatestVector = async (req, res) => {
  try {
    const data = await SkillVector.findOne({
      studentId: req.params.studentId,
    }).sort({ recordedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { recordVector, getVectorHistory, getLatestVector };
