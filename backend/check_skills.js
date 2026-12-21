require("dotenv").config();
const mongoose = require("mongoose");
const ExpertiseScore = require("./models/ExpertiseScore");

const checkSkills = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/portal");
    console.log("Connected to MongoDB");

    const skills = await ExpertiseScore.distinct("skill_name");
    console.log("\nUnique Skill Names in ExpertiseScore:");
    skills.forEach(s => console.log(` - "${s}"`));

    const aiLabScores = await ExpertiseScore.find({ skill_name: /AI Lab/i });
    console.log(`\nFound ${aiLabScores.length} AI Lab related scores.`);

    const mlScores = await ExpertiseScore.find({ skill_name: /ML|Machine Learning/i });
    console.log(`Found ${mlScores.length} ML related scores.`);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkSkills();
