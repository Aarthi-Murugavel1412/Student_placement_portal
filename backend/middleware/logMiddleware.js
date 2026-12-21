const AccessLog = require("../models/AccessLog");

const logAction = (action, description) => {
  return async (req, res, next) => {
    try {
      if (req.user) {
        const log = new AccessLog({
          user_id: req.user.id,
          user_email: req.user.email || "unknown",
          user_role: req.user.role,
          action,
          description,
          ip_address: req.ip || req.connection.remoteAddress,
        });
        await log.save();
      }
    } catch (err) {
      console.error("Log error:", err.message);
    }
    next();
  };
};

module.exports = logAction;
