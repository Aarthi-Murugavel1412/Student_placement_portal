// backend/routes/semesterRoute.js
const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const {
  recordSemester,
  getSemesterHistory,
  getGrowthAnalysis,
  getJobRoles,
} = require("../controllers/semesterController");

// GET /api/semester/roles — list of available job roles
router.get("/roles", verifyToken, getJobRoles);

// POST /api/semester/record — record a new semester snapshot
router.post("/record", verifyToken, recordSemester);

// GET /api/semester/:studentId — full semester history
router.get("/:studentId", verifyToken, getSemesterHistory);

// GET /api/semester/:studentId/growth — growth & pattern analysis
router.get("/:studentId/growth", verifyToken, getGrowthAnalysis);

module.exports = router;
