const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const Category = require("../models/Category");
const Skill = require("../models/Skill");
const ExpertiseProfile = require("../models/ExpertiseProfile");
const { authMiddleware } = require("../middleware/authMiddleware");

// Encryption/Decryption for CGPA
const SECRET_KEY = process.env.ENCRYPT_KEY;
const IV_LENGTH = 16;

const decrypt = (text) => {
  if (!text) return text;
  if (!text.includes(":")) return text; // Not encrypted
  try {
    const parts = text.split(":");
    const iv = Buffer.from(parts[0], "hex");
    const encryptedText = Buffer.from(parts[1], "hex");
    const decipher = crypto.createDecipheriv(
      "aes-256-cbc",
      Buffer.from(SECRET_KEY),
      iv,
    );
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (err) {
    console.error("Decryption error:", err);
    return text;
  }
};

// GET all categories with their skills
router.get("/categories-with-skills", authMiddleware, async (req, res) => {
  try {
    const categories = await Category.find({ is_active: true });

    const result = await Promise.all(
      categories.map(async (cat) => {
        const skills = await Skill.find({
          category_id: cat._id,
          is_active: true,
        });
        return {
          _id: cat._id,
          name: cat.name,
          icon: cat.icon,
          description: cat.description,
          skills,
        };
      }),
    );

    res.status(200).json({
      message: "Categories with skills fetched!",
      data: result,
    });
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// SAVE expertise form
router.post("/save", authMiddleware, async (req, res) => {
  const { skills } = req.body;

  try {
    // Check if profile exists
    const existing = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (existing) {
      // Update existing
      existing.skills = skills;
      existing.updated_at = Date.now();
      await existing.save();

      return res.status(200).json({
        message: "Expertise profile updated!",
        profile: existing,
      });
    }

    // Create new
    const profile = new ExpertiseProfile({
      user_id: req.user.id,
      skills,
    });

    await profile.save();

    res.status(201).json({
      message: "Expertise profile created!",
      profile,
    });
  } catch (err) {
    console.error("Save expertise error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET my expertise profile
router.get("/my-profile", authMiddleware, async (req, res) => {
  try {
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({ message: "No expertise profile found!" });
    }

    res.status(200).json({
      message: "Expertise profile fetched!",
      profile,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// SEED categories and skills (for development/admin only)
router.post("/seed-taxonomy", authMiddleware, async (req, res) => {
  try {
    // Delete existing data
    await Category.deleteMany({});
    await Skill.deleteMany({});

    // Create categories
    const categories = [
      {
        name: "Programming Languages",
        icon: "💻",
        description: "Core programming languages",
      },
      {
        name: "Web Development",
        icon: "🌐",
        description: "Frontend and backend web technologies",
      },
      { name: "Database", icon: "🗄️", description: "Database technologies" },
      {
        name: "DevOps",
        icon: "🚀",
        description: "DevOps and cloud technologies",
      },
      {
        name: "Data Science",
        icon: "📊",
        description: "Data analysis and machine learning",
      },
      {
        name: "Advanced Technologies",
        icon: "🚀",
        description: "Cutting-edge tech like IoT, Big Data, and Cloud",
      },
      {
        name: "Cybersecurity",
        icon: "🔐",
        description: "Cybersecurity technologies and practices",
      },
    ];

    const createdCategories = await Category.insertMany(categories);
    console.log(`✅ Created ${createdCategories.length} categories`);

    // Create skills for each category
    const skillsByCategory = {
      0: ["Python", "Java", "JavaScript", "C++", "C#", "Go", "Rust"],
      1: [
        "React",
        "Angular",
        "Vue.js",
        "Node.js",
        "Express",
        "Django",
        "Flask",
      ],
      2: ["MongoDB", "PostgreSQL", "MySQL", "Redis", "Elasticsearch"],
      3: [
        "Docker",
        "Kubernetes",
        "AWS",
        "Azure",
        "GCP",
        "Jenkins",
        "GitLab CI",
      ],
      4: [
        "Machine Learning",
        "Artificial Intelligence",
        "Pandas",
        "NumPy",
        "Scikit-learn",
        "TensorFlow",
        "PyTorch",
        "SQL Analytics",
      ],
      5: ["Big Data Analytics", "IoT", "Cloud Computing"],
      6: [
        "Network Security",
        "Cryptography",
        "Penetration Testing",
        "Ethical Hacking",
        "Incident Response",
        "Malware Analysis",
        "Firewall Administration",
        "Security Protocols",
        "Access Control",
        "Data Protection",
        "Security Auditing",
        "SIEM Tools",
        "Vulnerability Assessment",
        "Threat Intelligence",
      ],
    };

    let totalSkills = 0;
    for (const [categoryIndex, skillNames] of Object.entries(
      skillsByCategory,
    )) {
      const categoryId = createdCategories[parseInt(categoryIndex)]._id;
      const skillsData = skillNames.map((name) => ({
        category_id: categoryId,
        name,
        description: `${name} skill`,
        is_active: true,
      }));

      const createdSkills = await Skill.insertMany(skillsData);
      totalSkills += createdSkills.length;
    }

    console.log(`✅ Created ${totalSkills} skills`);

    res.status(200).json({
      message: "✅ Taxonomy seeded successfully!",
      categories: createdCategories.length,
      skills: totalSkills,
    });
  } catch (err) {
    console.error("Seed error:", err);
    res.status(500).json({ message: "Seeding failed!", error: err.message });
  }
});

// SEARCH cybersecurity experts by category and skill count
router.get("/search/cybersecurity", authMiddleware, async (req, res) => {
  try {
    const CybersecurityExpert = require("../models/CybersecurityExpert");
    const minSkills = parseInt(req.query.minSkills) || 6;
    const branch = req.query.branch || null;

    const query = { expert_skill_count: { $gte: minSkills } };
    if (branch) {
      query.department = branch;
    }

    const results = await CybersecurityExpert.find(query).sort({ expert_skill_count: -1 });

    res.status(200).json({
      message: `Found ${results.length} cybersecurity experts`,
      count: results.length,
      minSkills,
      branch: branch || "All",
      data: results.map(r => ({
          ...r.toObject(),
          cybersecurity_expert_count: r.expert_skill_count,
          cybersecurity_expert_skills: r.top_skills
      })),
    });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// SEARCH experts by category and skill count (generic)
router.get("/search", authMiddleware, async (req, res) => {
  try {
    const db = require("mongoose").connection.db;
    const category = req.query.category || null;
    const minSkills = parseInt(req.query.minSkills) || 3;
    const branch = req.query.branch || null;
    const proficiencyLevel = req.query.level || "Expert";

    if (!category) {
      return res.status(400).json({ message: "Category parameter required" });
    }

    const pipeline = [
      // Step 1: Match expertise profiles with specified category and level
      {
        $match: {
          "skills.category_name": {
            $regex: category,
            $options: "i",
          },
          "skills.proficiency_level": proficiencyLevel,
        },
      },
      // Step 2: Filter skills by category and level
      {
        $addFields: {
          filtered_skills: {
            $filter: {
              input: "$skills",
              as: "skill",
              cond: {
                $and: [
                  {
                    $regexMatch: {
                      input: "$$skill.category_name",
                      regex: category,
                      options: "i",
                    },
                  },
                  { $eq: ["$$skill.proficiency_level", proficiencyLevel] },
                ],
              },
            },
          },
        },
      },
      // Step 3: Match minimum skill count
      {
        $match: {
          $expr: { $gte: [{ $size: "$filtered_skills" }, minSkills] },
        },
      },
      // Step 4: Lookup user and student info
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user_info",
        },
      },
      {
        $lookup: {
          from: "studentprofiles",
          localField: "user_id",
          foreignField: "user_id",
          as: "student_info",
        },
      },
      // Step 5: Filter by branch if specified
      ...(branch
        ? [
            {
              $match: {
                "student_info.department": branch,
              },
            },
          ]
        : []),
      // Step 6: Project fields
      {
        $project: {
          _id: 1,
          user_id: 1,
          email: { $arrayElemAt: ["$user_info.email", 0] },
          full_name: { $arrayElemAt: ["$user_info.full_name", 0] },
          department: { $arrayElemAt: ["$student_info.department", 0] },
          cgpa: { $arrayElemAt: ["$student_info.cgpa", 0] },
          skill_count: { $size: "$filtered_skills" },
          skills: {
            $map: {
              input: "$filtered_skills",
              as: "skill",
              in: {
                skill_name: "$$skill.skill_name",
                proficiency_level: "$$skill.proficiency_level",
                years_of_experience: "$$skill.years_of_experience",
                is_certified: "$$skill.is_certified",
                quiz_score: "$$skill.quiz_score",
              },
            },
          },
        },
      },
      // Step 7: Sort by skill count descending
      {
        $sort: { skill_count: -1 },
      },
    ];

    const results = await db
      .collection("expertiseprofiles")
      .aggregate(pipeline)
      .toArray();

    res.status(200).json({
      message: `Found ${results.length} experts in ${category}`,
      count: results.length,
      category,
      minSkills,
      proficiencyLevel,
      branch: branch || "All",
      data: results,
    });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
