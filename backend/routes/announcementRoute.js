const express = require("express");
const router = express.Router();
const Announcement = require("../models/Announcement");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

// POST /api/announcements — Create (TNP only)
router.post(
  "/",
  authMiddleware,
  roleMiddleware("tnp_officer"),
  async (req, res) => {
    const { title, content, type, target_roles, is_pinned, expires_at } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required." });
    }
    try {
      const ann = new Announcement({
        title,
        content,
        type: type || "General",
        target_roles: target_roles || ["student", "faculty"],
        created_by: req.user.id,
        created_by_name: req.user.full_name || "TNP Office",
        is_pinned: is_pinned || false,
        expires_at: expires_at || null,
      });
      await ann.save();
      res.status(201).json({ message: "Announcement posted!", announcement: ann });
    } catch (err) {
      console.error("Create announcement error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// GET /api/announcements — All authenticated users see announcements relevant to their role
router.get("/", authMiddleware, async (req, res) => {
  try {
    const userRole = req.user.role;
    const now = new Date();
    const filter = {
      $or: [{ target_roles: userRole }, { target_roles: { $size: 0 } }],
      $and: [{ $or: [{ expires_at: null }, { expires_at: { $gt: now } }] }],
    };

    const announcements = await Announcement.find(filter)
      .sort({ is_pinned: -1, created_at: -1 })
      .limit(50);

    res.status(200).json({ announcements });
  } catch (err) {
    console.error("Fetch announcements error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/announcements/all — TNP sees all (including expired)
router.get(
  "/all",
  authMiddleware,
  roleMiddleware("tnp_officer"),
  async (req, res) => {
    try {
      const announcements = await Announcement.find({}).sort({ created_at: -1 });
      res.status(200).json({ announcements });
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// PUT /api/announcements/:id — Update (TNP only)
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("tnp_officer"),
  async (req, res) => {
    try {
      const ann = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      if (!ann) return res.status(404).json({ message: "Not found" });
      res.status(200).json({ message: "Updated!", announcement: ann });
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

// DELETE /api/announcements/:id — Delete (TNP only)
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("tnp_officer"),
  async (req, res) => {
    try {
      await Announcement.findByIdAndDelete(req.params.id);
      res.status(200).json({ message: "Deleted!" });
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;
