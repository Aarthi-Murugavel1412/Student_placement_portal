// backend/models/Assessment.js
const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [String],
  correctAnswer: { type: String, required: true },
  difficulty: { type: Number, default: 0 }, // IRT b-parameter (-3 to +3)
  discrimination: { type: Number, default: 1 }, // IRT a-parameter
  skill: { type: String, required: true },
});

const assessmentSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  jobRole: { type: String },
  questions: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
      questionText: String,
      selectedAnswer: String,
      correct: Boolean,
      difficulty: Number,
      skill: String,
    },
  ],
  abilityScore: { type: Number, default: 0 }, // IRT theta estimate
  totalQuestions: { type: Number, default: 0 },
  correctCount: { type: Number, default: 0 },
  completedAt: { type: Date, default: Date.now },
});

const Question = mongoose.model("Question", questionSchema);
const Assessment = mongoose.model("Assessment", assessmentSchema);

module.exports = { Question, Assessment };
