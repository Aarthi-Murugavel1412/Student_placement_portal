const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Document = require("../models/Document");
const { authMiddleware } = require("../middleware/authMiddleware");

// Create uploads/documents folder
const uploadDir = "uploads/documents/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, JPG, PNG, DOC, DOCX allowed!"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// UPLOAD document
router.post(
  "/upload",
  authMiddleware,
  upload.single("document"),
  async (req, res) => {
    try {
      const {
        document_type,
        title,
        description,
        skill_name,
        category_name,
        github_url,
      } = req.body;

      if (!document_type || !title || !skill_name) {
        return res.status(400).json({
          message: "Document type, title and skill name are required!",
        });
      }

      // For GitHub links — no file needed
      if (document_type === "github_link") {
        if (!github_url) {
          return res.status(400).json({
            message: "GitHub URL is required!",
          });
        }

        // Validate GitHub URL
        if (!github_url.includes("github.com")) {
          return res.status(400).json({
            message: "Please enter a valid GitHub URL!",
          });
        }
      } else {
        // For file uploads — file is required
        if (!req.file) {
          return res.status(400).json({
            message: "Please upload a file!",
          });
        }
      }

      // Calculate initial evidence score
      let evidence_score = 0;
      switch (document_type) {
        case "certification":
          evidence_score = 30;
          break;
        case "project_report":
          evidence_score = 25;
          break;
        case "github_link":
          evidence_score = 20;
          break;
        case "internship_letter":
          evidence_score = 25;
          break;
        case "transcript":
          evidence_score = 15;
          break;
        case "resume":
          evidence_score = 10;
          break;
        default:
          evidence_score = 10;
      }

      const newDoc = new Document({
        user_id: req.user.id,
        user_email: req.user.email,
        document_type,
        title,
        description,
        skill_name,
        category_name,
        file_name: req.file?.originalname,
        file_path: req.file?.path,
        file_size: req.file?.size,
        file_type: req.file?.mimetype,
        github_url: github_url || null,
        evidence_score,
        verification_status: "pending",
      });

      await newDoc.save();

      res.status(201).json({
        message: "Document uploaded successfully! Pending verification.",
        document: newDoc,
      });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },
);

// GET my documents
router.get("/my-documents", authMiddleware, async (req, res) => {
  try {
    const documents = await Document.find({ user_id: req.user.id }).sort({
      uploaded_at: -1,
    });

    res.status(200).json({
      message: "Documents fetched!",
      documents,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET all documents (TNP Officer/Faculty)
router.get("/all-documents", authMiddleware, async (req, res) => {
  try {
    if (!["tnp_officer", "faculty"].includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied!" });
    }

    const documents = await Document.find().sort({ uploaded_at: -1 });

    res.status(200).json({
      message: "All documents fetched!",
      documents,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// VERIFY document (TNP Officer/Faculty only)
router.put("/verify/:id", authMiddleware, async (req, res) => {
  try {
    if (!["tnp_officer", "faculty"].includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied!" });
    }

    const { status, note } = req.body;

    if (!["verified", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be verified or rejected!" });
    }

    const document = await Document.findByIdAndUpdate(
      req.params.id,
      {
        verification_status: status,
        verification_note: note,
        verified_by: req.user.id,
        verified_at: new Date(),
        // Increase score if verified
        evidence_score:
          status === "verified" ? document?.evidence_score + 10 : 0,
      },
      { new: true },
    );

    if (!document) {
      return res.status(404).json({ message: "Document not found!" });
    }

    res.status(200).json({
      message: `Document ${status} successfully!`,
      document,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE document
router.delete("/delete/:id", authMiddleware, async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!document) {
      return res.status(404).json({ message: "Document not found!" });
    }

    // Delete file from uploads folder
    if (document.file_path && fs.existsSync(document.file_path)) {
      fs.unlinkSync(document.file_path);
    }

    await Document.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Document deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
