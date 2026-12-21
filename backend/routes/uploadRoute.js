const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const FileUpload = require("../models/FileUpload");
const { authMiddleware } = require("../middleware/authMiddleware");
const logAction = require("../middleware/logMiddleware");
// Create uploads folder if not exists
const uploadDir = "uploads/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

// File filter — allowed types only
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error("Invalid file type! Only JPG, PNG, PDF, DOC, DOCX allowed"),
      false,
    );
  }
};

// Multer config — max 5MB
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// UPLOAD FILE
router.post(
  "/upload",
  authMiddleware,
  logAction("UPLOADED_FILE", "User uploaded a file"),
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded!" });
      }

      // Save file info to MongoDB
      const newFile = new FileUpload({
        user_id: req.user.id,
        original_name: req.file.originalname,
        file_name: req.file.filename,
        file_type: req.file.mimetype,
        file_size: req.file.size,
        file_path: req.file.path,
      });

      await newFile.save();

      res.status(201).json({
        message: "File uploaded successfully!",
        file: {
          original_name: req.file.originalname,
          file_name: req.file.filename,
          file_path: req.file.path,
          file_type: req.file.mimetype,
          file_size: `${(req.file.size / 1024).toFixed(2)} KB`,
          uploaded_at: newFile.uploaded_at,
        },
      });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(500).json({ message: err.message || "Upload failed" });
    }
  },
);

// GET all files of logged in user
router.get("/my-files", authMiddleware, async (req, res) => {
  try {
    const files = await FileUpload.find({ user_id: req.user.id }).sort({
      uploaded_at: -1,
    });

    res.status(200).json({
      message: "Files fetched successfully!",
      files,
    });
  } catch (err) {
    console.error("Fetch files error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE file
router.delete(
  "/delete/:id",
  authMiddleware,
  logAction("DELETED_FILE", "User deleted a file"),
  async (req, res) => {
    try {
      const file = await FileUpload.findOne({
        _id: req.params.id,
        user_id: req.user.id,
      });

      if (!file) {
        return res.status(404).json({ message: "File not found!" });
      }

      // Delete from folder
      if (fs.existsSync(file.file_path)) {
        fs.unlinkSync(file.file_path);
      }

      // Delete from MongoDB
      await FileUpload.findByIdAndDelete(req.params.id);

      res.status(200).json({ message: "File deleted successfully!" });
    } catch (err) {
      console.error("Delete error:", err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Multer error handler
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({ message: "File too large! Max size is 5MB" });
    }
  }
  res.status(400).json({ message: err.message });
});

module.exports = router;
