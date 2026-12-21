const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  user_email: {
    type: String,
    required: true,
  },
  document_type: {
    type: String,
    enum: [
      "certification",
      "project_report",
      "github_link",
      "resume",
      "transcript",
      "internship_letter",
    ],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  skill_name: {
    type: String,
    required: true,
  },
  category_name: {
    type: String,
  },
  // For file uploads
  file_name: {
    type: String,
  },
  file_path: {
    type: String,
  },
  file_size: {
    type: Number,
  },
  file_type: {
    type: String,
  },
  // For GitHub links
  github_url: {
    type: String,
  },
  // Verification
  verification_status: {
    type: String,
    enum: ["pending", "verified", "rejected"],
    default: "pending",
  },
  verification_note: {
    type: String,
  },
  verified_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  verified_at: {
    type: Date,
  },
  // Scoring
  evidence_score: {
    type: Number,
    default: 0,
  },
  uploaded_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Document", documentSchema);
