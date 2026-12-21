// backend/routes/readinessRoute.js
const express = require("express");
const router = express.Router();
const {
  computeScore,
  getReadiness,
} = require("../controllers/readinessController");
const verifyToken = require("../middleware/verifyToken");

router.post("/compute", verifyToken, computeScore);
router.get("/:studentId", verifyToken, getReadiness);

module.exports = router;
