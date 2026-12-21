require("dotenv").config();
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");
  } catch (err) {
    console.error("Database connection error:", err.message);
    process.exit(1);
  }
};

const analyzeDatabase = async () => {
  try {
    const db = mongoose.connection.db;

    console.log("\n📊 DATABASE ANALYSIS");
    console.log("=".repeat(100));

    // Check collections
    const collections = await db.listCollections().toArray();
    console.log("\nAvailable Collections:");
    collections.forEach((c) => console.log(`  - ${c.name}`));

    // Dedicated Tables Analysis
    const cyberTableCount = await db.collection("cybersecurityexperts").countDocuments();
    console.log(`\n🛡️  Cybersecurity Experts Table: ${cyberTableCount} records`);

    const aiLabTableCount = await db.collection("ailabstudents").countDocuments();
    console.log(`🤖 AI Lab Recruitment Table: ${aiLabTableCount} records`);

    // Count expertise profiles
    const expertiseCount = await db
      .collection("expertiseprofiles")
      .countDocuments();
    console.log(`\n📈 Expertise Profiles: ${expertiseCount}`);

    // Count student profiles
    const studentCount = await db
      .collection("studentprofiles")
      .countDocuments();
    console.log(`📈 Student Profiles: ${studentCount}`);

    // Check for AI Lab scores in student profiles
    const aiLabCount = await db
      .collection("studentprofiles")
      .countDocuments({ ai_lab_score: { $exists: true, $ne: "" } });
    console.log(`📊 Students with AI Lab Scores: ${aiLabCount}`);

    // Count categories
    const categoryCount = await db.collection("categories").countDocuments();
    console.log(`📈 Categories: ${categoryCount}`);

    // List all categories
    const categories = await db.collection("categories").find({}).toArray();
    console.log("\n📋 Available Categories:");
    categories.forEach((cat) => {
      console.log(`  - ${cat.name} (${cat.description || "N/A"})`);
    });

    // Sample expertise profiles
    const sampleExpertise = await db
      .collection("expertiseprofiles")
      .find({})
      .limit(5)
      .toArray();

    if (sampleExpertise.length > 0) {
      console.log("\n📝 Sample Expertise Profiles (first 5):");
      sampleExpertise.forEach((profile, idx) => {
        console.log(`\n  ${idx + 1}. User ID: ${profile.user_id}`);
        if (profile.skills && profile.skills.length > 0) {
          console.log(`     Total Skills: ${profile.skills.length}`);
          profile.skills.slice(0, 3).forEach((skill) => {
            console.log(
              `       - ${skill.skill_name} (${skill.category_name}): ${skill.proficiency_level}`,
            );
          });
        }
      });
    }

    // Get proficiency levels distribution
    const proficiencyStats = await db
      .collection("expertiseprofiles")
      .aggregate([
        {
          $unwind: "$skills",
        },
        {
          $group: {
            _id: "$skills.proficiency_level",
            count: { $sum: 1 },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ])
      .toArray();

    console.log("\n📊 Proficiency Level Distribution:");
    proficiencyStats.forEach((stat) => {
      console.log(`  ${stat._id}: ${stat.count}`);
    });

    // Get category distribution
    const categoryStats = await db
      .collection("expertiseprofiles")
      .aggregate([
        {
          $unwind: "$skills",
        },
        {
          $group: {
            _id: "$skills.category_name",
            count: { $sum: 1 },
          },
        },
        {
          $sort: { count: -1 },
        },
        {
          $limit: 10,
        },
      ])
      .toArray();

    console.log("\n📊 Top 10 Skill Categories:");
    categoryStats.forEach((stat) => {
      console.log(`  ${stat._id}: ${stat.count} skills`);
    });

    // Specific AI/ML/Cyber Analysis
    const aiMlSkills = await db.collection("expertiseprofiles").aggregate([
      { $unwind: "$skills" },
      { $match: { "skills.skill_name": { $regex: /AI|Machine Learning|Cyber/i } } },
      { $group: { _id: "$skills.skill_name", count: { $sum: 1 } } }
    ]).toArray();

    console.log("\n🎯 Target Domain Skill Count:");
    aiMlSkills.forEach(skill => {
      console.log(`  ${skill._id}: ${skill.count} students`);
    });

    console.log("\n" + "=".repeat(100));
  } catch (err) {
    console.error("Query error:", err.message);
  }
};

const main = async () => {
  await connectDB();
  await analyzeDatabase();
  await mongoose.connection.close();
};

main();
