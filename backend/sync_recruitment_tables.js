require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const { mongoose: StudentProfile } = require("./models/StudentProfile");
const ExpertiseProfile = require("./models/ExpertiseProfile");
const ExpertiseScore = require("./models/ExpertiseScore");

// New Models
const CybersecurityExpert = require("./models/CybersecurityExpert");
const AILabStudent = require("./models/AILabStudent");

const syncTables = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/portal");
    console.log("Connected to MongoDB for Table Sync");

    // 1. Sync Cybersecurity Experts Table
    console.log("Syncing CybersecurityExpert table...");
    await CybersecurityExpert.deleteMany({});
    
    const db = mongoose.connection.db;
    const cyberPipeline = [
      { $match: { "skills.category_name": { $regex: /cybersecurity|security/i }, "skills.proficiency_level": "Expert" } },
      { $lookup: { from: "users", localField: "user_id", foreignField: "_id", as: "user" } }
    ];

    const cyberResults = await db.collection("expertiseprofiles").aggregate(cyberPipeline).toArray();

    for (const res of cyberResults) {
        const expertSkills = res.skills.filter(s => /cybersecurity|security/i.test(s.category_name) && s.proficiency_level === "Expert");
        if (expertSkills.length >= 6) {
            // Fetch student profile to decrypt CGPA
            const profile = await StudentProfile.findOne({ user_id: res.user_id });
            let decryptedCGPA = "N/A";
            
            if (profile) {
                try {
                    const decrypted = profile.getDecrypted();
                    decryptedCGPA = decrypted.cgpa || "N/A";
                } catch (err) {
                    console.warn(`Could not decrypt CGPA for user ${res.user_id}`);
                }
            }

            await CybersecurityExpert.create({
                user_id: res.user_id,
                full_name: res.user[0]?.full_name || "Unknown",
                email: res.user[0]?.email || "N/A",
                department: profile?.department || "N/A",
                cgpa: decryptedCGPA, 
                expert_skill_count: expertSkills.length,
                top_skills: expertSkills.map(s => ({
                    skill_name: s.skill_name,
                    proficiency_level: s.proficiency_level,
                    quiz_score: s.quiz_score,
                    is_certified: s.is_certified
                }))
            });
        }
    }
    console.log(`✅ Synced ${await CybersecurityExpert.countDocuments()} experts to CybersecurityExpert collection (with decrypted CGPA).`);

    // 2. Sync AI Lab Students Table
    console.log("Syncing AILabStudent table...");
    await AILabStudent.deleteMany({});

    const allProfiles = await StudentProfile.find().populate('user_id');
    for (const profile of allProfiles) {
        try {
            const decrypted = profile.getDecrypted();
            const cgpa = parseFloat(decrypted.cgpa) || 0;
            const aiLabScore = parseFloat(decrypted.ai_lab_score) || 0;

            if (cgpa > 7 && aiLabScore > 60) {
                // Check ML skill
                const mlSkill = await ExpertiseScore.findOne({ 
                    user_id: profile.user_id._id, 
                    skill_name: { $regex: /^(Machine Learning|ML|Artificial Intelligence|AI)$/i } 
                });

                if (mlSkill) {
                    const totalScore = (cgpa / 7) * 40 + (aiLabScore / 100) * 60;
                    await AILabStudent.create({
                        user_id: profile.user_id._id,
                        full_name: profile.full_name,
                        email: profile.user_id.email,
                        department: profile.department,
                        cgpa: cgpa,
                        ai_lab_score: aiLabScore,
                        total_weighted_score: parseFloat(totalScore.toFixed(2)),
                        is_eligible: profile.is_placement_eligible
                    });
                }
            }
        } catch (err) {}
    }
    console.log(`✅ Synced ${await AILabStudent.countDocuments()} students to AILabStudent collection.`);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

syncTables();
