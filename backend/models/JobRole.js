const mongoose = require("mongoose");

const jobRoleSchema = new mongoose.Schema({
  role_title: {
    type: String,
    required: true,
    unique: true,
    // e.g. 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer'
  },
  industry: {
    type: String,
    required: true,
    // e.g. 'IT', 'Finance', 'Healthcare'
  },
  experience_level: {
    type: String,
    enum: ["Entry", "Mid", "Senior", "Lead"],
    default: "Entry",
  },
  description: {
    type: String,
  },
  required_skills: [
    {
      skill_name: { type: String, required: true },
      category_name: { type: String },
      required_proficiency: {
        type: String,
        enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
        default: "Intermediate",
      },
      importance: {
        type: String,
        enum: ["Must Have", "Good to Have", "Optional"],
        default: "Must Have",
      },
      weightage: {
        type: Number,
        default: 10, // percentage weightage
      },
    },
  ],
  average_salary: {
    type: String,
  },
  top_companies: [String],
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("JobRole", jobRoleSchema);
