const mongoose = require("mongoose");

const facultyProfileSchema = new mongoose.Schema({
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
  department: {
    type: String,
  },
  subjects_teaching: {
    type: String,
  },
  experience: {
    type: String,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("FacultyProfile", facultyProfileSchema);
