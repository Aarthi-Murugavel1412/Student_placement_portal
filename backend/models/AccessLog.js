const mongoose = require("mongoose");

const accessLogSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  user_email: {
    type: String,
    required: true,
  },
  user_role: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: true,
    // e.g. 'VIEWED_PROFILE', 'EDITED_PROFILE', 'UPLOADED_FILE', 'DELETED_FILE'
  },
  description: {
    type: String,
    required: true,
  },
  ip_address: {
    type: String,
  },
  accessed_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("AccessLog", accessLogSchema);
