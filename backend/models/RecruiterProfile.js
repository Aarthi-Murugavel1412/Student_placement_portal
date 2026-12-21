const mongoose = require("mongoose");

const recruiterProfileSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  full_name: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
  },
  company: {
    type: String,
  },
  position: {
    type: String,
  },
  experience: {
    type: String,
  },
  skills: {
    type: [String],
    default: [],
  },
  hired_students: [
    {
      student_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      student_name: String,
      student_email: String,
      hired_skills: [String],
      hired_at: {
        type: Date,
        default: Date.now,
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

module.exports = mongoose.model("RecruiterProfile", recruiterProfileSchema);
