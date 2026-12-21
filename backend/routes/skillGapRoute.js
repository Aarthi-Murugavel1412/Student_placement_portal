const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const {
  analyzeGap,
  getGapReport,
  getJobRoles,
} = require("../controllers/skillGapController");

router.post("/analyze", verifyToken, analyzeGap);
router.get("/roles", verifyToken, getJobRoles);
router.get("/:studentId", verifyToken, getGapReport);

module.exports = router;
