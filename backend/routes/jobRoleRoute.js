const express = require("express");
const router = express.Router();
const JobRole = require("../models/JobRole");
const { authMiddleware } = require("../middleware/authMiddleware");

// GET all job roles
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const jobRoles = await JobRole.find().sort({ role_title: 1 });
    res.status(200).json({
      message: "Job roles fetched!",
      jobRoles,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET single job role
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const jobRole = await JobRole.findById(req.params.id);
    if (!jobRole) {
      return res.status(404).json({ message: "Job role not found!" });
    }
    res.status(200).json({ message: "Job role fetched!", jobRole });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// CREATE job role (TNP Officer only)
router.post("/create", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "TNP Officers only!" });
    }

    const {
      role_title,
      industry,
      experience_level,
      description,
      required_skills,
      average_salary,
      top_companies,
    } = req.body;

    const existing = await JobRole.findOne({ role_title });
    if (existing) {
      return res.status(400).json({ message: "Job role already exists!" });
    }

    const jobRole = new JobRole({
      role_title,
      industry,
      experience_level,
      description,
      required_skills,
      average_salary,
      top_companies,
      created_by: req.user.id,
    });

    await jobRole.save();

    res.status(201).json({
      message: "Job role created successfully!",
      jobRole,
    });
  } catch (err) {
    console.error("Job role create error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE job role
router.put("/update/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "TNP Officers only!" });
    }

    const jobRole = await JobRole.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!jobRole) {
      return res.status(404).json({ message: "Job role not found!" });
    }

    res.status(200).json({
      message: "Job role updated!",
      jobRole,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE job role
router.delete("/delete/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "TNP Officers only!" });
    }

    await JobRole.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Job role deleted!" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// SEED default job roles
router.post("/seed", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "TNP Officers only!" });
    }

    const defaultRoles = [
      {
        role_title: "Full Stack Developer",
        industry: "IT",
        experience_level: "Entry",
        description: "Develops both frontend and backend of web applications",
        average_salary: "4-8 LPA",
        top_companies: ["TCS", "Infosys", "Wipro", "Cognizant", "HCL"],
        required_skills: [
          {
            skill_name: "React",
            category_name: "Web Development",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "Node.js",
            category_name: "Web Development",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "MongoDB",
            category_name: "Database",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 15,
          },
          {
            skill_name: "JavaScript",
            category_name: "Programming",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 25,
          },
          {
            skill_name: "HTML/CSS",
            category_name: "Web Development",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 10,
          },
          {
            skill_name: "Git",
            category_name: "Tools",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 10,
          },
        ],
      },
      {
        role_title: "Data Scientist",
        industry: "IT",
        experience_level: "Entry",
        description: "Analyzes data and builds ML models for business insights",
        average_salary: "5-10 LPA",
        top_companies: ["Amazon", "Google", "Microsoft", "Flipkart", "Zomato"],
        required_skills: [
          {
            skill_name: "Python",
            category_name: "Programming",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 25,
          },
          {
            skill_name: "Machine Learning",
            category_name: "AI/ML",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 25,
          },
          {
            skill_name: "TensorFlow",
            category_name: "AI/ML",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 15,
          },
          {
            skill_name: "MongoDB",
            category_name: "Database",
            required_proficiency: "Beginner",
            importance: "Good to Have",
            weightage: 10,
          },
          {
            skill_name: "Computer Vision",
            category_name: "AI/ML",
            required_proficiency: "Beginner",
            importance: "Optional",
            weightage: 10,
          },
          {
            skill_name: "NLP",
            category_name: "AI/ML",
            required_proficiency: "Beginner",
            importance: "Optional",
            weightage: 15,
          },
        ],
      },
      {
        role_title: "DevOps Engineer",
        industry: "IT",
        experience_level: "Mid",
        description:
          "Manages CI/CD pipelines, cloud infrastructure and deployments",
        average_salary: "6-12 LPA",
        top_companies: ["Amazon", "IBM", "Accenture", "Capgemini", "Oracle"],
        required_skills: [
          {
            skill_name: "AWS",
            category_name: "Cloud",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 30,
          },
          {
            skill_name: "Docker",
            category_name: "Cloud",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "Kubernetes",
            category_name: "Cloud",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "Linux",
            category_name: "Networking",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 15,
          },
          {
            skill_name: "CI/CD",
            category_name: "Networking",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 15,
          },
        ],
      },
      {
        role_title: "Backend Developer",
        industry: "IT",
        experience_level: "Entry",
        description: "Builds server-side logic, APIs and database management",
        average_salary: "4-7 LPA",
        top_companies: ["Zoho", "Freshworks", "PayTM", "Swiggy", "Ola"],
        required_skills: [
          {
            skill_name: "Node.js",
            category_name: "Web Development",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 25,
          },
          {
            skill_name: "Python",
            category_name: "Programming",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 20,
          },
          {
            skill_name: "MongoDB",
            category_name: "Database",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "PostgreSQL",
            category_name: "Database",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 15,
          },
          {
            skill_name: "Redis",
            category_name: "Database",
            required_proficiency: "Beginner",
            importance: "Optional",
            weightage: 10,
          },
          {
            skill_name: "AWS",
            category_name: "Cloud",
            required_proficiency: "Beginner",
            importance: "Good to Have",
            weightage: 10,
          },
        ],
      },
      {
        role_title: "Machine Learning Engineer",
        industry: "IT",
        experience_level: "Mid",
        description: "Builds and deploys ML models at production scale",
        average_salary: "8-15 LPA",
        top_companies: ["Google", "Microsoft", "NVIDIA", "Adobe", "Samsung"],
        required_skills: [
          {
            skill_name: "Python",
            category_name: "Programming",
            required_proficiency: "Expert",
            importance: "Must Have",
            weightage: 25,
          },
          {
            skill_name: "TensorFlow",
            category_name: "AI/ML",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "PyTorch",
            category_name: "AI/ML",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "Machine Learning",
            category_name: "AI/ML",
            required_proficiency: "Expert",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "AWS",
            category_name: "Cloud",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 15,
          },
        ],
      },
      {
        role_title: "Big Data Architect",
        industry: "IT",
        experience_level: "Mid",
        description: "Designs large scale data processing systems and data lakes",
        average_salary: "12-20 LPA",
        top_companies: ["Cloudera", "Databricks", "Amazon", "Snowflake", "IBM"],
        required_skills: [
          {
            skill_name: "Big Data Analytics",
            category_name: "Advanced Technologies",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 35,
          },
          {
            skill_name: "Cloud Computing",
            category_name: "Advanced Technologies",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 25,
          },
          {
            skill_name: "Python",
            category_name: "Programming",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "MongoDB",
            category_name: "Database",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 20,
          },
        ],
      },
      {
        role_title: "IoT Solutions Engineer",
        industry: "IT/Manufacturing",
        experience_level: "Entry",
        description: "Develops end-to-end IoT solutions from sensors to cloud",
        average_salary: "6-10 LPA",
        top_companies: ["Bosch", "GE", "Intel", "Cisco", "Siemens"],
        required_skills: [
          {
            skill_name: "IoT",
            category_name: "Advanced Technologies",
            required_proficiency: "Advanced",
            importance: "Must Have",
            weightage: 40,
          },
          {
            skill_name: "Cloud Computing",
            category_name: "Advanced Technologies",
            required_proficiency: "Beginner",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "Python",
            category_name: "Programming",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "Linux",
            category_name: "Networking",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 20,
          },
        ],
      },
      {
        role_title: "Cloud Solutions Architect",
        industry: "IT",
        experience_level: "Mid",
        description: "Designs and migrates enterprise apps to cloud environments",
        average_salary: "10-18 LPA",
        top_companies: ["AWS", "Azure", "Google Cloud", "Oracle", "Salesforce"],
        required_skills: [
          {
            skill_name: "Cloud Computing",
            category_name: "Advanced Technologies",
            required_proficiency: "Expert",
            importance: "Must Have",
            weightage: 40,
          },
          {
            skill_name: "Networking",
            category_name: "Networking",
            required_proficiency: "Intermediate",
            importance: "Must Have",
            weightage: 20,
          },
          {
            skill_name: "Big Data Analytics",
            category_name: "Advanced Technologies",
            required_proficiency: "Beginner",
            importance: "Good to Have",
            weightage: 20,
          },
          {
            skill_name: "Node.js",
            category_name: "Web Development",
            required_proficiency: "Intermediate",
            importance: "Good to Have",
            weightage: 20,
          },
        ],
      },
    ];

    let inserted = 0;
    for (const role of defaultRoles) {
      const exists = await JobRole.findOne({ role_title: role.role_title });
      if (!exists) {
        await JobRole.create(role);
        inserted++;
      }
    }

    res.status(200).json({
      message: `${inserted} job roles seeded successfully!`,
    });
  } catch (err) {
    console.error("Seed error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
