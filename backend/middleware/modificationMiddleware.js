const ModificationHistory = require("../models/ModificationHistory");

const trackModification = (section, action) => {
  return async (req, res, next) => {
    // Store original send function
    const originalSend = res.json.bind(res);

    // Override res.json to capture response
    res.json = async (data) => {
      try {
        if (req.user && res.statusCode < 400) {
          await ModificationHistory.create({
            user_id: req.user.id,
            user_email: req.user.email || "unknown",
            user_role: req.user.role,
            modified_section: section,
            action,
            old_data: req.oldData || null,
            new_data: req.body || null,
            modified_at: new Date(),
          });
        }
      } catch (err) {
        console.error("Modification tracking error:", err.message);
      }
      return originalSend(data);
    };

    next();
  };
};

module.exports = trackModification;
