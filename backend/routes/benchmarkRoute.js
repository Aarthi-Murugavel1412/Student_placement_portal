// backend/routes/benchmarkRoute.js
const express = require("express");
const router = express.Router();
const { getBenchmark } = require("../controllers/benchmarkController");
const verifyToken = require("../middleware/verifyToken");

router.get("/", verifyToken, getBenchmark);

module.exports = router;
