const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema({
  skill_name: {
    type: String,
    required: true,
  },
  category_name: {
    type: String,
    required: true,
  },
  proficiency_level: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
    required: true,
  },
  question: {
    type: String,
    required: true,
  },
  options: {
    a: { type: String, required: true },
    b: { type: String, required: true },
    c: { type: String, required: true },
    d: { type: String, required: true },
  },
  correct_answer: {
    type: String,
    enum: ["a", "b", "c", "d"],
    required: true,
  },
  explanation: {
    type: String,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("QuizQuestion", quizQuestionSchema);
