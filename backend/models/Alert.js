// backend/models/Alert.js
const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  type: {
    type: String,
    enum: ["gap", "assessment", "readiness", "inactivity"],
    required: true,
  },
  severity: {
    type: String,
    enum: ["Critical", "Warning", "Info"],
    default: "Info",
  },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Alert", alertSchema);
