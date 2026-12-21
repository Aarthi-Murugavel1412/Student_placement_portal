const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const LoginHistory = require("../models/LoginHistory");
const AccessLog = require("../models/AccessLog");
const ModificationHistory = require("../models/ModificationHistory");
const User = require("../models/User");

// GET full security audit report (TNP Officer only)
router.get("/report", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "tnp_officer") {
      return res
        .status(403)
        .json({ message: "Access denied! TNP Officers only." });
    }

    // Total users
    const totalUsers = await User.countDocuments();
    const studentCount = await User.countDocuments({ role: "student" });
    const facultyCount = await User.countDocuments({ role: "faculty" });
    const tnpCount = await User.countDocuments({ role: "tnp_officer" });

    // Login stats
    const totalLogins = await LoginHistory.countDocuments({
      status: "success",
    });
    const failedLogins = await LoginHistory.countDocuments({
      status: "failed",
    });

    // Recent logins (last 10)
    const recentLogins = await LoginHistory.find({ status: "success" })
      .sort({ login_time: -1 })
      .limit(10);

    // Recent failed attempts (last 10)
    const recentFailed = await LoginHistory.find({ status: "failed" })
      .sort({ login_time: -1 })
      .limit(10);

    // Access logs stats
    const totalAccess = await AccessLog.countDocuments();
    const profileViews = await AccessLog.countDocuments({
      action: "VIEWED_PROFILE",
    });
    const profileEdits = await AccessLog.countDocuments({
      action: "EDITED_PROFILE",
    });
    const fileUploads = await AccessLog.countDocuments({
      action: "UPLOADED_FILE",
    });
    const fileDeletes = await AccessLog.countDocuments({
      action: "DELETED_FILE",
    });

    // Recent access logs (last 10)
    const recentAccess = await AccessLog.find()
      .sort({ accessed_at: -1 })
      .limit(10);

    // Modification stats
    const totalModifications = await ModificationHistory.countDocuments();
    const createdCount = await ModificationHistory.countDocuments({
      action: "CREATED",
    });
    const updatedCount = await ModificationHistory.countDocuments({
      action: "UPDATED",
    });
    const deletedCount = await ModificationHistory.countDocuments({
      action: "DELETED",
    });

    // Recent modifications (last 10)
    const recentModifications = await ModificationHistory.find()
      .sort({ modified_at: -1 })
      .limit(10);

    res.status(200).json({
      message: "Security Audit Report",
      generated_at: new Date(),
      report: {
        user_summary: {
          total_users: totalUsers,
          students: studentCount,
          faculty: facultyCount,
          tnp_officers: tnpCount,
        },
        login_summary: {
          total_successful_logins: totalLogins,
          total_failed_logins: failedLogins,
          recent_logins: recentLogins,
          recent_failed_attempts: recentFailed,
        },
        access_summary: {
          total_access_events: totalAccess,
          profile_views: profileViews,
          profile_edits: profileEdits,
          file_uploads: fileUploads,
          file_deletes: fileDeletes,
          recent_access: recentAccess,
        },
        modification_summary: {
          total_modifications: totalModifications,
          created: createdCount,
          updated: updatedCount,
          deleted: deletedCount,
          recent_modifications: recentModifications,
        },
      },
    });
  } catch (err) {
    console.error("Audit report error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
