// backend/routes/assessmentRoute.js
const express = require("express");
const router = express.Router();
const {
  getNextQuestion,
  submitAnswer,
  saveAssessment,
  getAssessmentHistory,
  seedQuestions,
} = require("../controllers/assessmentController");
const verifyToken = require("../middleware/verifyToken");

router.get("/next", verifyToken, getNextQuestion);
router.post("/submit", verifyToken, submitAnswer);
router.post("/save", verifyToken, saveAssessment);
router.get("/history/:studentId", verifyToken, getAssessmentHistory);
router.post("/seed", seedQuestions); // dev only, remove in production

module.exports = router;
