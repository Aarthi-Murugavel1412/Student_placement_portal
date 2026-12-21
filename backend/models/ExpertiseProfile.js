const mongoose = require("mongoose");

const expertiseProfileSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  skills: [
    {
      skill_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Skill",
      },
      skill_name: {
        type: String,
        required: true,
      },
      category_name: {
        type: String,
        required: true,
      },
      proficiency_level: {
        type: String,
        enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
        required: true,
      },
      years_of_experience: {
        type: Number,
        default: 0,
      },
      is_certified: {
        type: Boolean,
        default: false,
      },
      certificate_file_name: {
        type: String,
      },
      certificate_file_path: {
        type: String,
      },
      verified: {
        type: Boolean,
        default: false,
      },
      quiz_score: {
        type: Number,
        default: 0,
      },
      quiz_passed: {
        type: Boolean,
        default: false,
      },
    },
  ],
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("ExpertiseProfile", expertiseProfileSchema);
