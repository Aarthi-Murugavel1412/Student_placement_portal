require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    const userSchema = new mongoose.Schema({
      full_name: String,
      email: { type: String, unique: true },
      password: String,
      role: {
        type: String,
        enum: ["student", "faculty", "tnp_officer", "recruiter"],
        default: "student",
      },
      created_at: { type: Date, default: Date.now },
    });

    const User = mongoose.models.User || mongoose.model("User", userSchema);

    // Delete existing admin if any
    await User.deleteOne({ email: "murugan@gmail.com" });
    console.log("Old admin deleted!");

    // Hash password
    const hashedPassword = await bcrypt.hash("Admin@1234", 12);

    // Create fresh admin
    const admin = new User({
      full_name: "System Admin",
      email: "murugan@gmail.com",
      password: hashedPassword,
      role: "tnp_officer",
    });

    await admin.save();

    console.log("✅ Admin created successfully!");
    console.log("Email: murugan@gmail.com");
    console.log("Password: Admin@1234");

    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
};

seedAdmin();
