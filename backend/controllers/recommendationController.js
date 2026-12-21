const SkillGap = require("../models/SkillGap");
const Recommendation = require("../models/Recommendation");

// ── COMPLETE RESOURCE LIBRARY FOR ALL SKILLS ──────────────────────────
const resourceLibrary = {
  Python: [
    {
      title: "Python for Everybody",
      platform: "Coursera",
      type: "Course",
      url: "https://www.coursera.org/specializations/python",
    },
    {
      title: "Complete Python Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/complete-python-bootcamp/",
    },
    {
      title: "Python Tutorial – Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=rfscVS0vtbw",
    },
    {
      title: "Python Documentation",
      platform: "python.org",
      type: "Docs",
      url: "https://docs.python.org/3/tutorial/",
    },
  ],
  React: [
    {
      title: "React – The Complete Guide",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/react-the-complete-guide-incl-redux/",
    },
    {
      title: "Full Stack Open – React",
      platform: "University of Helsinki",
      type: "Course",
      url: "https://fullstackopen.com/en/",
    },
    {
      title: "React Crash Course",
      platform: "YouTube (Traversy Media)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=w7ejDZ8SWv8",
    },
    {
      title: "Official React Docs",
      platform: "react.dev",
      type: "Docs",
      url: "https://react.dev/learn",
    },
  ],
  MongoDB: [
    {
      title: "MongoDB Basics",
      platform: "MongoDB University",
      type: "Course",
      url: "https://learn.mongodb.com/learning-paths/introduction-to-mongodb",
    },
    {
      title: "MongoDB & Mongoose – Node",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/the-complete-developers-guide-to-mongodb/",
    },
    {
      title: "MongoDB Crash Course",
      platform: "YouTube (Traversy Media)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=-56x56UppqQ",
    },
  ],
  DSA: [
    {
      title: "Data Structures & Algorithms",
      platform: "Coursera (UC San Diego)",
      type: "Course",
      url: "https://www.coursera.org/specializations/data-structures-algorithms",
    },
    {
      title: "Algorithms, Part I",
      platform: "Coursera (Princeton)",
      type: "Course",
      url: "https://www.coursera.org/learn/algorithms-part1",
    },
    {
      title: "DSA Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=8hly31xKli0",
    },
    {
      title: "LeetCode Practice",
      platform: "LeetCode",
      type: "Practice",
      url: "https://leetcode.com/",
    },
  ],
  SQL: [
    {
      title: "SQL for Data Science",
      platform: "Coursera (UC Davis)",
      type: "Course",
      url: "https://www.coursera.org/learn/sql-for-data-science",
    },
    {
      title: "The Complete SQL Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/the-complete-sql-bootcamp/",
    },
    {
      title: "SQL Tutorial Full",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
    },
    {
      title: "SQLZoo Practice",
      platform: "SQLZoo",
      type: "Practice",
      url: "https://sqlzoo.net/",
    },
  ],
  NodeJS: [
    {
      title: "Node.js, Express, MongoDB Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/nodejs-express-mongodb-bootcamp/",
    },
    {
      title: "Node.js Crash Course",
      platform: "YouTube (Traversy Media)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=fBNz5xF-Kx4",
    },
    {
      title: "Node.js Official Docs",
      platform: "nodejs.org",
      type: "Docs",
      url: "https://nodejs.org/en/docs/",
    },
  ],
  ML: [
    {
      title: "Machine Learning Specialization",
      platform: "Coursera (Andrew Ng)",
      type: "Course",
      url: "https://www.coursera.org/specializations/machine-learning-introduction",
    },
    {
      title: "ML A-Z Hands-On",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/machinelearning/",
    },
    {
      title: "Machine Learning Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=NWONeJKn6kc",
    },
  ],
  AWS: [
    {
      title: "AWS Cloud Practitioner",
      platform: "Coursera (AWS)",
      type: "Course",
      url: "https://www.coursera.org/learn/aws-cloud-practitioner-essentials",
    },
    {
      title: "AWS Certified Solutions Architect",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/",
    },
    {
      title: "AWS Tutorial Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=ubCNZFQZqBE",
    },
  ],
  Git: [
    {
      title: "Git & GitHub Crash Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
    },
    {
      title: "Version Control with Git",
      platform: "Coursera (Atlassian)",
      type: "Course",
      url: "https://www.coursera.org/learn/version-control-with-git",
    },
    {
      title: "Pro Git Book",
      platform: "git-scm.com",
      type: "Docs",
      url: "https://git-scm.com/book/en/v2",
    },
  ],
  OOP: [
    {
      title: "Object Oriented Programming in Java",
      platform: "Coursera (Duke)",
      type: "Course",
      url: "https://www.coursera.org/specializations/object-oriented-programming",
    },
    {
      title: "OOP Concepts Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=SiBw7os-_zI",
    },
  ],
  DBMS: [
    {
      title: "Database Management Essentials",
      platform: "Coursera (CU Boulder)",
      type: "Course",
      url: "https://www.coursera.org/learn/database-management",
    },
    {
      title: "DBMS Full Course",
      platform: "YouTube (Gate Smashers)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=T7AxM7Vqvaw",
    },
  ],
  WebDev: [
    {
      title: "The Web Developer Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/the-web-developer-bootcamp/",
    },
    {
      title: "Responsive Web Design",
      platform: "freeCodeCamp",
      type: "Course",
      url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
    },
  ],
  Docker: [
    {
      title: "Docker & Kubernetes: The Practical Guide",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/docker-kubernetes-the-practical-guide/",
    },
    {
      title: "Docker Crash Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=fqMOX6JJhGo",
    },
  ],
};

const getDefaultResource = (skillName) => {
  return [
    {
      title: `Search ${skillName} courses`,
      platform: "Coursera",
      type: "Course",
      url: `https://www.coursera.org/search?query=${encodeURIComponent(skillName)}`,
      icon: "🎓",
    },
    {
      title: `${skillName} tutorials`,
      platform: "Udemy",
      type: "Course",
      url: `https://www.udemy.com/courses/search/?q=${encodeURIComponent(skillName)}`,
      icon: "🎓",
    },
    {
      title: `Learn ${skillName} – Free`,
      platform: "YouTube",
      type: "Video",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skillName + " tutorial")}`,
      icon: "▶️",
    },
  ];
};

// Get recommendations based on latest skill gap
const getSkillGapRecommendations = async (req, res) => {
  try {
    const { studentId } = req.params;

    const latestGap = await SkillGap.findOne({ studentId }).sort({
      analyzedAt: -1,
    });

    if (!latestGap) {
      return res.status(404).json({ message: "No skill gap found" });
    }

    const recommendations = {};

    latestGap.skills.forEach((skill) => {
      if (skill.gap > 0) {
        recommendations[skill.skillName] = {
          gap: skill.gap,
          resources:
            resourceLibrary[skill.skillName] ||
            getDefaultResource(skill.skillName),
        };
      }
    });

    res.json({ recommendations });
  } catch (err) {
    console.error("Get skill gap recommendations error:", err);
    res.status(500).json({ error: err.message });
  }
};

const generateRecommendations = async (req, res) => {
  try {
    const { studentId, jobRole, skillGaps } = req.body;

    if (!studentId || !jobRole || !skillGaps || !Array.isArray(skillGaps)) {
      return res.status(400).json({
        message:
          "Invalid input: studentId, jobRole, and skillGaps array required",
        details: {
          studentId: !!studentId,
          jobRole: !!jobRole,
          skillGaps: Array.isArray(skillGaps),
        },
      });
    }

    const recommendations = skillGaps
      .filter((s) => s.gap > 0)
      .map((s) => ({
        skill: s.skillName,
        gap: s.gap,
        priority: s.gap >= 4 ? "High" : s.gap >= 2 ? "Medium" : "Low",
        resources:
          resourceLibrary[s.skillName] || getDefaultResource(s.skillName),
      }));

    const result = await Recommendation.create({
      studentId,
      jobRole,
      recommendations,
    });

    res.status(201).json(result);
  } catch (err) {
    console.error("Generate recommendations error:", err);
    res.status(500).json({ error: err.message, details: err.toString() });
  }
};

const getStoredRecommendations = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({ message: "studentId is required" });
    }

    const data = await Recommendation.find({
      studentId: studentId,
    }).sort({ generatedAt: -1 });

    res.json(data);
  } catch (err) {
    console.error("Get stored recommendations error:", err);
    res.status(500).json({ error: err.message, details: err.toString() });
  }
};

// ✅ SINGLE EXPORT ONLY
module.exports = {
  getSkillGapRecommendations,
  generateRecommendations,
  getStoredRecommendations,
};
