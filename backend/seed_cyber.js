require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const ExpertiseProfile = require("./models/ExpertiseProfile");
const { mongoose: StudentProfile } = require("./models/StudentProfile");

const seedCybersecurityExperts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/portal");
    console.log("Connected to MongoDB");

    // Find some students
    const students = await User.find({ role: "student" }).limit(3);
    
    if (students.length < 1) {
      console.log("No students found to seed.");
      process.exit(0);
    }

    const cyberSkills = [
      "Network Security",
      "Cryptography",
      "Penetration Testing",
      "Ethical Hacking",
      "Incident Response",
      "Malware Analysis"
    ];

    for (let i = 0; i < students.length; i++) {
      const user = students[i];
      console.log(`Seeding Cybersecurity skills for ${user.full_name}`);

      const skills = cyberSkills.map(name => ({
        skill_id: new mongoose.Types.ObjectId(),
        skill_name: name,
        category_name: "Cybersecurity",
        proficiency_level: "Expert",
        years_of_experience: 3 + i,
        is_certified: true,
        quiz_score: 85 + i
      }));

      await ExpertiseProfile.findOneAndUpdate(
        { user_id: user._id },
        { skills },
        { upsert: true }
      );

      // Ensure they have a student profile with CGPA
      await StudentProfile.findOneAndUpdate(
        { user_id: user._id },
        { 
          full_name: user.full_name,
          department: "CSE",
          cgpa: "9.0",
          ai_lab_score: "80"
        },
        { upsert: true }
      );
    }

    console.log("Successfully seeded Cybersecurity experts!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedCybersecurityExperts();
