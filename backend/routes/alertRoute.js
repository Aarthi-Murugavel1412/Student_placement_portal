// backend/routes/alertRoute.js
const express = require("express");
const router = express.Router();
const {
  generateAlerts,
  getAlerts,
  markRead,
} = require("../controllers/alertController");
const verifyToken = require("../middleware/verifyToken");

router.post("/generate", verifyToken, generateAlerts);
router.get("/:studentId", verifyToken, getAlerts);
router.put("/read/:studentId", verifyToken, markRead);

module.exports = router;
