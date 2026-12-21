// backend/routes/reportRoute.js
const express = require("express");
const router = express.Router();
const { generateReport } = require("../controllers/reportController");
const verifyToken = require("../middleware/verifyToken");

router.get("/generate", verifyToken, generateReport);

module.exports = router;
