const mongoose = require("mongoose");

const badgeSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  user_email: {
    type: String,
    required: true,
  },
  skill_name: {
    type: String,
    required: true,
  },
  category_name: {
    type: String,
  },
  badge_type: {
    type: String,
    enum: [
      "quiz_verified",
      "certified",
      "expert",
      "advanced",
      "intermediate",
      "beginner",
      "document_verified",
    ],
    required: true,
  },
  badge_label: {
    type: String,
    required: true,
  },
  badge_icon: {
    type: String,
    default: "🏅",
  },
  proficiency_level: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
  },
  quiz_score: {
    type: Number,
    default: 0,
  },
  is_verified: {
    type: Boolean,
    default: true,
  },
  earned_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Badge", badgeSchema);
