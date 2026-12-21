require("dotenv").config();
const mongoose = require("mongoose");
const { mongoose: StudentProfile } = require("./models/StudentProfile");
const ExpertiseScore = require("./models/ExpertiseScore");
const User = require("./models/User");

const seedTestScores = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/portal");
    console.log("Connected to MongoDB");

    const allProfiles = await StudentProfile.find().populate("user_id");
    console.log(`Checking ${allProfiles.length} students...`);

    let seededCount = 0;

    for (const profile of allProfiles) {
      try {
        const decrypted = profile.getDecrypted();
        const cgpa = parseFloat(decrypted.cgpa) || 0;

        if (cgpa > 7) {
          console.log(`Updating AI Lab and ML data for ${profile.full_name} (CGPA: ${cgpa})`);

          // Update profile with AI Lab Score
          profile.ai_lab_score = "75"; // Store as string for encryption
          await profile.save();

          // Seed Machine Learning Skill
          await ExpertiseScore.findOneAndUpdate(
            { user_id: profile.user_id._id, skill_name: "Machine Learning" },
            {
              user_email: profile.user_id.email,
              category_name: "Data Science",
              total_score: 85,
              quiz_score: 80,
              evidence_score: 90,
              self_score: 85,
              final_proficiency: "Advanced",
              is_verified: true
            },
            { upsert: true }
          );

          seededCount++;
        }
      } catch (err) {
        console.warn(`Skipping student ${profile.full_name}: ${err.message}`);
      }
    }

    console.log(`\nSuccessfully updated AI/ML data for ${seededCount} students.`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedTestScores();
