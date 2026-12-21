// backend/routes/progressRoute.js
const express = require("express");
const router = express.Router();
const {
  recordProgress,
  getProgress,
} = require("../controllers/progressController");
const verifyToken = require("../middleware/verifyToken");

router.post("/record", verifyToken, recordProgress);
router.get("/:studentId", verifyToken, getProgress);

module.exports = router;
