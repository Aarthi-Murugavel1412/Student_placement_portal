const mongoose = require("mongoose");

const cybersecurityExpertSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  full_name: String,
  email: String,
  department: String,
  cgpa: String,
  expert_skill_count: Number,
  top_skills: [
    {
      skill_name: String,
      proficiency_level: String,
      quiz_score: Number,
      is_certified: Boolean,
    },
  ],
  last_updated: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("CybersecurityExpert", cybersecurityExpertSchema);
