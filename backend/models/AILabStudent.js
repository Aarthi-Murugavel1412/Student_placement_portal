const mongoose = require("mongoose");

const aiLabStudentSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  full_name: String,
  email: String,
  department: String,
  cgpa: Number,
  ai_lab_score: Number,
  total_weighted_score: Number,
  is_eligible: {
    type: Boolean,
    default: false,
  },
  last_updated: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("AILabStudent", aiLabStudentSchema);
