const mongoose = require("mongoose");

const modificationHistorySchema = new mongoose.Schema({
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
  modified_section: {
    type: String,
    required: true,
    // e.g. 'STUDENT_PROFILE', 'FACULTY_PROFILE', 'TNP_PROFILE', 'FILE'
  },
  action: {
    type: String,
    required: true,
    // e.g. 'CREATED', 'UPDATED', 'DELETED'
  },
  old_data: {
    type: Object,
    default: null,
    // stores previous values before edit
  },
  new_data: {
    type: Object,
    default: null,
    // stores new values after edit
  },
  modified_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model(
  "ModificationHistory",
  modificationHistorySchema,
);
