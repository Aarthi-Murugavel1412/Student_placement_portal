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

const seedCybersecurityExperts = async () => {
  try {
    const db = mongoose.connection.db;

    console.log("\n🔐 SEEDING CYBERSECURITY EXPERTS DATA");
    console.log("=".repeat(100));

    // Step 1: Create/Update Cybersecurity Category
    const cybersecurityCategory = {
      name: "Cybersecurity",
      description: "Cybersecurity technologies and practices",
      icon: "🔒",
      is_active: true,
      created_at: new Date(),
    };

    const categoryResult = await db
      .collection("categories")
      .updateOne(
        { name: "Cybersecurity" },
        { $set: cybersecurityCategory },
        { upsert: true },
      );

    console.log(`✅ Cybersecurity category created/updated`);

    // Get all student profiles to add expertise to them
    const students = await db.collection("studentprofiles").find({}).toArray();

    if (students.length === 0) {
      console.log("\n⚠️  No students found. Creating sample students first...");

      // Create sample users
      const sampleUsers = [
        {
          full_name: "Arjun Kumar",
          email: "arjun.kumar@student.edu",
          role: "student",
        },
        {
          full_name: "Priya Sharma",
          email: "priya.sharma@student.edu",
          role: "student",
        },
        {
          full_name: "Vikram Singh",
          email: "vikram.singh@student.edu",
          role: "student",
        },
        {
          full_name: "Neha Verma",
          email: "neha.verma@student.edu",
          role: "student",
        },
        {
          full_name: "Aditya Patel",
          email: "aditya.patel@student.edu",
          role: "student",
        },
      ];

      const insertedUsers = [];
      for (const user of sampleUsers) {
        const userResult = await db
          .collection("users")
          .updateOne({ email: user.email }, { $set: user }, { upsert: true });
        insertedUsers.push(user);
      }

      // Create student profiles for these users
      for (let i = 0; i < sampleUsers.length; i++) {
        const userData = await db
          .collection("users")
          .findOne({ email: sampleUsers[i].email });

        const departments = ["CSE", "ECE", "ME"];
        const studentProfile = {
          user_id: userData._id,
          full_name: sampleUsers[i].full_name,
          role: "student",
          department: departments[i % 3],
          arrears: 0,
          is_placement_eligible: true,
          cgpa: (7 + Math.random() * 2).toFixed(2),
          created_at: new Date(),
          updated_at: new Date(),
        };

        await db.collection("studentprofiles").insertOne(studentProfile);
      }

      console.log(`✅ Created ${sampleUsers.length} sample students`);
    }

    // Get students again (now with proper data)
    const allStudents = await db
      .collection("studentprofiles")
      .find({})
      .toArray();

    // Step 2: Add cybersecurity expertise to students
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

    console.log(
      `\n📝 Adding cybersecurity expertise to ${Math.min(allStudents.length, 3)} students...\n`,
    );

    // Add expertise for first 3 students (from different branches)
    for (let i = 0; i < Math.min(allStudents.length, 3); i++) {
      const student = allStudents[i];
      const selectedSkills = cybersecuritySkills.slice(0, 6 + i); // 6, 7, 8 skills

      // Build expertise profile
      const expertiseProfile = {
        user_id: student.user_id,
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

      // Update or insert expertise profile
      await db
        .collection("expertiseprofiles")
        .updateOne(
          { user_id: student.user_id },
          { $set: expertiseProfile },
          { upsert: true },
        );

      const dept = student.department || "CSE";
      console.log(
        `✅ ${student.full_name} (${dept}) - ${selectedSkills.length} Cybersecurity Expert Skills`,
      );
    }

    console.log("\n" + "=".repeat(100));
    console.log("✅ SEEDING COMPLETE!\n");
  } catch (err) {
    console.error("Seed error:", err.message);
  }
};

const main = async () => {
  await connectDB();
  await seedCybersecurityExperts();
  await mongoose.connection.close();
};

main();
