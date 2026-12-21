const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  type: {
    type: String,
    enum: ["General", "Urgent", "Job Drive", "Holiday", "Workshop"],
    default: "General",
  },
  target_roles: {
    type: [String],
    default: ["student", "faculty"],
  },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  created_by_name: { type: String },
  is_pinned: { type: Boolean, default: false },
  expires_at: { type: Date, default: null },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Announcement", announcementSchema);
