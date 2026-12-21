const mongoose = require("mongoose");

const loginHistorySchema = new mongoose.Schema({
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
  login_time: {
    type: Date,
    default: Date.now,
  },
  logout_time: {
    type: Date,
    default: null,
  },
  ip_address: {
    type: String,
  },
  device_info: {
    type: String,
  },
  status: {
    type: String,
    enum: ["success", "failed"],
    default: "success",
  },
});

module.exports = mongoose.model("LoginHistory", loginHistorySchema);
