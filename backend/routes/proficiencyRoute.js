const express = require("express");
const router = express.Router();
const ProficiencyStandard = require("../models/ProficiencyStandard");
const { authMiddleware } = require("../middleware/authMiddleware");

// GET all proficiency standards
router.get("/standards", authMiddleware, async (req, res) => {
  try {
    const standards = await ProficiencyStandard.find().sort({
      category_name: 1,
    });

    res.status(200).json({
      message: "Proficiency standards fetched!",
      standards,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET standards by skill name
router.get("/standards/:skillName", authMiddleware, async (req, res) => {
  try {
    const standard = await ProficiencyStandard.findOne({
      skill_name: req.params.skillName,
    });

    if (!standard) {
      return res.status(404).json({ message: "Standard not found!" });
    }

    res.status(200).json({
      message: "Standard fetched!",
      standard,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// SEED default proficiency standards
router.post("/seed-standards", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res.status(403).json({ message: "TNP Officers only!" });
    }

    const standards = [
      {
        skill_name: "Python",
        category_name: "Programming",
        levels: {
          beginner: {
            label: "Beginner",
            score_range: { min: 0, max: 25 },
            description: "Basic syntax, variables, loops, functions",
            industry_benchmark: "Fresher / Intern level",
            expected_skills: [
              "Variables",
              "Loops",
              "Functions",
              "Lists",
              "Basic OOP",
            ],
            typical_role: "Intern / Trainee",
          },
          intermediate: {
            label: "Intermediate",
            score_range: { min: 26, max: 50 },
            description: "OOP, file handling, libraries like NumPy/Pandas",
            industry_benchmark: "0-2 years experience",
            expected_skills: [
              "OOP",
              "File I/O",
              "NumPy",
              "Pandas",
              "Error Handling",
            ],
            typical_role: "Junior Developer",
          },
          advanced: {
            label: "Advanced",
            score_range: { min: 51, max: 75 },
            description: "Frameworks (Django/Flask), APIs, databases, testing",
            industry_benchmark: "2-4 years experience",
            expected_skills: [
              "Django",
              "Flask",
              "REST APIs",
              "Unit Testing",
              "SQL/NoSQL",
            ],
            typical_role: "Mid-level Developer",
          },
          expert: {
            label: "Expert",
            score_range: { min: 76, max: 100 },
            description:
              "Architecture, optimization, ML/AI, open source contribution",
            industry_benchmark: "4+ years experience",
            expected_skills: [
              "System Design",
              "ML Libraries",
              "Performance Tuning",
              "Open Source",
            ],
            typical_role: "Senior Developer / Tech Lead",
          },
        },
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        levels: {
          beginner: {
            label: "Beginner",
            score_range: { min: 0, max: 25 },
            description: "Basic components, JSX, props, state",
            industry_benchmark: "Fresher level",
            expected_skills: ["JSX", "Components", "Props", "useState"],
            typical_role: "Intern",
          },
          intermediate: {
            label: "Intermediate",
            score_range: { min: 26, max: 50 },
            description: "Hooks, routing, API calls, forms",
            industry_benchmark: "0-2 years",
            expected_skills: [
              "useEffect",
              "React Router",
              "Axios",
              "Form Handling",
            ],
            typical_role: "Junior Frontend Developer",
          },
          advanced: {
            label: "Advanced",
            score_range: { min: 51, max: 75 },
            description: "Redux, performance optimization, testing",
            industry_benchmark: "2-4 years",
            expected_skills: [
              "Redux",
              "Context API",
              "React Query",
              "Jest",
              "Lazy Loading",
            ],
            typical_role: "Mid-level Frontend Developer",
          },
          expert: {
            label: "Expert",
            score_range: { min: 76, max: 100 },
            description: "Architecture, custom hooks, micro-frontends",
            industry_benchmark: "4+ years",
            expected_skills: [
              "Micro-frontends",
              "Custom Hooks",
              "SSR",
              "Next.js",
              "Web Performance",
            ],
            typical_role: "Senior Frontend / Architect",
          },
        },
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        levels: {
          beginner: {
            label: "Beginner",
            score_range: { min: 0, max: 25 },
            description: "Basic CRUD, collections, documents",
            industry_benchmark: "Fresher level",
            expected_skills: [
              "CRUD",
              "Collections",
              "Documents",
              "Basic Queries",
            ],
            typical_role: "Intern",
          },
          intermediate: {
            label: "Intermediate",
            score_range: { min: 26, max: 50 },
            description: "Aggregation, indexing, Mongoose ODM",
            industry_benchmark: "0-2 years",
            expected_skills: [
              "Aggregation",
              "Indexes",
              "Mongoose",
              "Relationships",
            ],
            typical_role: "Junior Backend Developer",
          },
          advanced: {
            label: "Advanced",
            score_range: { min: 51, max: 75 },
            description: "Replication, sharding, performance tuning",
            industry_benchmark: "2-4 years",
            expected_skills: [
              "Replication",
              "Sharding",
              "Atlas",
              "Performance",
              "Security",
            ],
            typical_role: "Mid-level Backend Developer",
          },
          expert: {
            label: "Expert",
            score_range: { min: 76, max: 100 },
            description: "Distributed systems, cluster management",
            industry_benchmark: "4+ years",
            expected_skills: [
              "Cluster Admin",
              "Ops Manager",
              "Change Streams",
              "Time Series",
            ],
            typical_role: "Database Architect / DBA",
          },
        },
      },
      {
        skill_name: "AWS",
        category_name: "Cloud",
        levels: {
          beginner: {
            label: "Beginner",
            score_range: { min: 0, max: 25 },
            description: "Basic cloud concepts, S3, EC2",
            industry_benchmark: "Fresher level",
            expected_skills: ["EC2", "S3", "IAM Basics", "Cloud Concepts"],
            typical_role: "Cloud Intern",
          },
          intermediate: {
            label: "Intermediate",
            score_range: { min: 26, max: 50 },
            description: "VPC, Lambda, RDS, deployment",
            industry_benchmark: "0-2 years",
            expected_skills: [
              "VPC",
              "Lambda",
              "RDS",
              "CloudWatch",
              "Elastic Beanstalk",
            ],
            typical_role: "Cloud Associate",
          },
          advanced: {
            label: "Advanced",
            score_range: { min: 51, max: 75 },
            description: "Architecture, CI/CD, security, cost optimization",
            industry_benchmark: "2-4 years",
            expected_skills: [
              "CloudFormation",
              "EKS",
              "CodePipeline",
              "WAF",
              "Cost Explorer",
            ],
            typical_role: "Cloud Engineer",
          },
          expert: {
            label: "Expert",
            score_range: { min: 76, max: 100 },
            description: "Multi-region architecture, AWS certifications",
            industry_benchmark: "4+ years",
            expected_skills: [
              "Solutions Architect",
              "Multi-region",
              "Well-Architected Framework",
            ],
            typical_role: "Cloud Architect / Solutions Architect",
          },
        },
      },
      {
        skill_name: "Machine Learning",
        category_name: "AI/ML",
        levels: {
          beginner: {
            label: "Beginner",
            score_range: { min: 0, max: 25 },
            description: "Basic ML concepts, supervised learning",
            industry_benchmark: "Fresher level",
            expected_skills: [
              "Linear Regression",
              "Classification",
              "Scikit-learn Basics",
            ],
            typical_role: "ML Intern",
          },
          intermediate: {
            label: "Intermediate",
            score_range: { min: 26, max: 50 },
            description: "Model training, evaluation, feature engineering",
            industry_benchmark: "0-2 years",
            expected_skills: [
              "Feature Engineering",
              "Cross Validation",
              "Ensemble Methods",
              "Pandas",
            ],
            typical_role: "Junior Data Scientist",
          },
          advanced: {
            label: "Advanced",
            score_range: { min: 51, max: 75 },
            description: "Deep learning, NLP, computer vision",
            industry_benchmark: "2-4 years",
            expected_skills: [
              "Neural Networks",
              "TensorFlow",
              "PyTorch",
              "NLP",
              "CNN/RNN",
            ],
            typical_role: "ML Engineer / Data Scientist",
          },
          expert: {
            label: "Expert",
            score_range: { min: 76, max: 100 },
            description: "Research, custom architectures, MLOps",
            industry_benchmark: "4+ years",
            expected_skills: [
              "Custom Models",
              "MLOps",
              "Research Papers",
              "Model Deployment",
            ],
            typical_role: "Senior ML Engineer / AI Researcher",
          },
        },
      },
    ];

    // Insert standards
    for (const standard of standards) {
      const exists = await ProficiencyStandard.findOne({
        skill_name: standard.skill_name,
      });
      if (!exists) {
        await ProficiencyStandard.create(standard);
      }
    }

    res.status(200).json({
      message: "Proficiency standards seeded successfully!",
    });
  } catch (err) {
    console.error("Seed error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
