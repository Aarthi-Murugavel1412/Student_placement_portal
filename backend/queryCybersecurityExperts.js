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

const findCybersecurityExperts = async () => {
  try {
    // Get the database
    const db = mongoose.connection.db;

    // Aggregation pipeline to find cybersecurity experts
    const pipeline = [
      // Step 1: Match expertise profiles with cybersecurity expert level skills
      {
        $match: {
          "skills.category_name": {
            $regex: "cybersecurity|security|network security|cyber",
            $options: "i",
          },
          "skills.proficiency_level": "Expert",
        },
      },
      // Step 2: Filter and count cybersecurity expert skills
      {
        $addFields: {
          cybersecurity_expert_skills: {
            $filter: {
              input: "$skills",
              as: "skill",
              cond: {
                $and: [
                  {
                    $regexMatch: {
                      input: "$$skill.category_name",
                      regex: "cybersecurity|security|network security|cyber",
                      options: "i",
                    },
                  },
                  { $eq: ["$$skill.proficiency_level", "Expert"] },
                ],
              },
            },
          },
        },
      },
      // Step 3: Match only those with at least 6 cybersecurity expert skills
      {
        $match: {
          $expr: { $gte: [{ $size: "$cybersecurity_expert_skills" }, 6] },
        },
      },
      // Step 4: Lookup user info to get email and name
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user_info",
        },
      },
      // Step 5: Lookup student profile to get department/branch
      {
        $lookup: {
          from: "studentprofiles",
          localField: "user_id",
          foreignField: "user_id",
          as: "student_info",
        },
      },
      // Step 6: Project the desired fields
      {
        $project: {
          _id: 1,
          user_id: 1,
          email: { $arrayElemAt: ["$user_info.email", 0] },
          full_name: { $arrayElemAt: ["$user_info.full_name", 0] },
          department: { $arrayElemAt: ["$student_info.department", 0] },
          cgpa: { $arrayElemAt: ["$student_info.cgpa", 0] },
          cybersecurity_expert_count: { $size: "$cybersecurity_expert_skills" },
          cybersecurity_expert_skills: {
            $map: {
              input: "$cybersecurity_expert_skills",
              as: "skill",
              in: {
                skill_name: "$$skill.skill_name",
                category_name: "$$skill.category_name",
                years_of_experience: "$$skill.years_of_experience",
                is_certified: "$$skill.is_certified",
                quiz_score: "$$skill.quiz_score",
              },
            },
          },
        },
      },
      // Step 7: Sort by expertise count descending
      {
        $sort: { cybersecurity_expert_count: -1 },
      },
    ];

    const result = await db
      .collection("expertiseprofiles")
      .aggregate(pipeline)
      .toArray();

    console.log("\n✅ CYBERSECURITY EXPERTS FOUND: " + result.length);
    console.log("=".repeat(100));

    if (result.length === 0) {
      console.log(
        "❌ No students found with at least 6 cybersecurity expert skills.",
      );
      console.log("\nNote: The query searches for skills with:");
      console.log(
        "  - Category containing: cybersecurity, security, network security, cyber",
      );
      console.log("  - Proficiency level: Expert");
      console.log("  - Minimum count: 6 skills");
    } else {
      result.forEach((student, index) => {
        console.log(`\n${index + 1}. ${student.full_name}`);
        console.log(`   Email: ${student.email}`);
        console.log(`   Department/Branch: ${student.department}`);
        console.log(`   CGPA: ${student.cgpa || "N/A"}`);
        console.log(
          `   Cybersecurity Expert Skills: ${student.cybersecurity_expert_count}`,
        );
        console.log(`   Skills:`);
        student.cybersecurity_expert_skills.forEach((skill) => {
          console.log(`     - ${skill.skill_name} (${skill.category_name})`);
          if (skill.years_of_experience)
            console.log(
              `       Experience: ${skill.years_of_experience} years`,
            );
          if (skill.is_certified) console.log(`       ✓ Certified`);
          if (skill.quiz_score)
            console.log(`       Quiz Score: ${skill.quiz_score}`);
        });
      });
    }

    console.log("\n" + "=".repeat(100));
  } catch (err) {
    console.error("Query error:", err.message);
  }
};

// Alternative query - grouping by department (showing any 3 branches)
const findCybersecurityExpertsByBranch = async () => {
  try {
    const db = mongoose.connection.db;

    const pipeline = [
      // Step 1: Match cybersecurity expert skills
      {
        $match: {
          "skills.category_name": {
            $regex: "cybersecurity|security|network security|cyber",
            $options: "i",
          },
          "skills.proficiency_level": "Expert",
        },
      },
      // Step 2: Filter cybersecurity expert skills
      {
        $addFields: {
          cybersecurity_expert_skills: {
            $filter: {
              input: "$skills",
              as: "skill",
              cond: {
                $and: [
                  {
                    $regexMatch: {
                      input: "$$skill.category_name",
                      regex: "cybersecurity|security|network security|cyber",
                      options: "i",
                    },
                  },
                  { $eq: ["$$skill.proficiency_level", "Expert"] },
                ],
              },
            },
          },
        },
      },
      // Step 3: Match minimum 6 skills
      {
        $match: {
          $expr: { $gte: [{ $size: "$cybersecurity_expert_skills" }, 6] },
        },
      },
      // Step 4: Lookup student info
      {
        $lookup: {
          from: "studentprofiles",
          localField: "user_id",
          foreignField: "user_id",
          as: "student_info",
        },
      },
      // Step 5: Lookup user info
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user_info",
        },
      },
      // Step 6: Group by department
      {
        $group: {
          _id: { $arrayElemAt: ["$student_info.department", 0] },
          students: {
            $push: {
              name: { $arrayElemAt: ["$user_info.full_name", 0] },
              email: { $arrayElemAt: ["$user_info.email", 0] },
              expert_skills_count: { $size: "$cybersecurity_expert_skills" },
            },
          },
          count: { $sum: 1 },
        },
      },
      // Step 7: Limit to 3 branches
      {
        $limit: 3,
      },
      // Step 8: Sort by count descending
      {
        $sort: { count: -1 },
      },
    ];

    const result = await db
      .collection("expertiseprofiles")
      .aggregate(pipeline)
      .toArray();

    console.log("\n✅ CYBERSECURITY EXPERTS BY BRANCH (TOP 3 BRANCHES):");
    console.log("=".repeat(100));

    if (result.length === 0) {
      console.log("❌ No data found.");
    } else {
      result.forEach((branch, index) => {
        console.log(`\n${index + 1}. Branch: ${branch._id || "Unknown"}`);
        console.log(`   Total Expert Students: ${branch.count}`);
        console.log(`   Students:`);
        branch.students.forEach((student) => {
          console.log(`     - ${student.name} (${student.email})`);
          console.log(`       Expert Skills: ${student.expert_skills_count}`);
        });
      });
    }

    console.log("\n" + "=".repeat(100));
  } catch (err) {
    console.error("Query error:", err.message);
  }
};

const main = async () => {
  await connectDB();

  console.log("\n📊 QUERYING CYBERSECURITY EXPERTS IN DATABASE");
  console.log(
    "Criteria: Expert level in cybersecurity domain with minimum 6 subjects",
  );

  await findCybersecurityExperts();
  await findCybersecurityExpertsByBranch();

  await mongoose.connection.close();
};

main();
