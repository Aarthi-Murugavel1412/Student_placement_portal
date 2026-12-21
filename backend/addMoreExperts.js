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

const addMoreExperts = async () => {
  try {
    const db = mongoose.connection.db;

    console.log(
      "\n🔐 ADDING MORE CYBERSECURITY EXPERTS FROM DIFFERENT BRANCHES",
    );
    console.log("=".repeat(100));

    // Create more sample users for ECE and ME branches
    const newStudents = [
      {
        full_name: "Rajesh Gupta",
        email: "rajesh.gupta@student.edu",
        department: "ECE",
        skills: 8,
      },
      {
        full_name: "Anjali Desai",
        email: "anjali.desai@student.edu",
        department: "ME",
        skills: 6,
      },
      {
        full_name: "Rohan Mishra",
        email: "rohan.mishra@student.edu",
        department: "ECE",
        skills: 7,
      },
    ];

    const cybersecuritySkills = [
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
    ];

    console.log("\n📝 Creating new cybersecurity experts...\n");

    for (const studentData of newStudents) {
      // Check if user already exists
      let user = await db
        .collection("users")
        .findOne({ email: studentData.email });

      if (!user) {
        const userResult = await db.collection("users").insertOne({
          full_name: studentData.full_name,
          email: studentData.email,
          role: "student",
          password: "hashed_password",
          created_at: new Date(),
        });
        user = await db
          .collection("users")
          .findOne({ _id: userResult.insertedId });
      }

      // Create/Update student profile
      const studentProfile = {
        user_id: user._id,
        full_name: studentData.full_name,
        role: "student",
        department: studentData.department,
        arrears: 0,
        is_placement_eligible: true,
        cgpa: (7.5 + Math.random() * 2).toFixed(2),
        created_at: new Date(),
        updated_at: new Date(),
      };

      const profileResult = await db
        .collection("studentprofiles")
        .updateOne(
          { user_id: user._id },
          { $set: studentProfile },
          { upsert: true },
        );

      // Create expertise profile with cybersecurity skills
      const selectedSkills = cybersecuritySkills.slice(0, studentData.skills);

      const expertiseProfile = {
        user_id: user._id,
        skills: selectedSkills.map((skillName, idx) => ({
          skill_id: new mongoose.Types.ObjectId(),
          skill_name: skillName,
          category_name: "Cybersecurity",
          proficiency_level: "Expert",
          years_of_experience: 2 + idx,
          is_certified: idx % 2 === 0,
          verified: true,
          quiz_score: 85 + Math.random() * 15,
          quiz_passed: true,
        })),
        created_at: new Date(),
      };

      await db
        .collection("expertiseprofiles")
        .updateOne(
          { user_id: user._id },
          { $set: expertiseProfile },
          { upsert: true },
        );

      console.log(
        `✅ ${studentData.full_name} (${studentData.department}) - ${selectedSkills.length} Cybersecurity Expert Skills`,
      );
    }

    console.log("\n" + "=".repeat(100));
    console.log("✅ NEW EXPERTS ADDED!\n");
  } catch (err) {
    console.error("Error:", err.message);
  }
};

const main = async () => {
  await connectDB();
  await addMoreExperts();
  await mongoose.connection.close();
};

main();
