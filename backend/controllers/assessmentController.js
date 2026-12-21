// backend/controllers/assessmentController.js
const { Question, Assessment } = require("../models/Assessment");

// IRT probability: P(correct) = 1 / (1 + exp(-a*(theta - b)))
const irtProbability = (theta, a, b) => {
  return 1 / (1 + Math.exp(-a * (theta - b)));
};

// Update theta using MLE approximation after each response
const updateTheta = (theta, correct, a, b) => {
  const p = irtProbability(theta, a, b);
  const delta = correct ? 0.5 * (1 - p) : -0.5 * p;
  return Math.max(-3, Math.min(3, theta + delta));
};

// GET /api/assessment/next — get next adaptive question
const getNextQuestion = async (req, res) => {
  try {
    const { theta = 0, skill, askedIds = [] } = req.query;
    const thetaNum = parseFloat(theta);
    const askedArray = Array.isArray(askedIds)
      ? askedIds
      : [askedIds].filter(Boolean);

    // Find question closest to student's current ability
    const questions = await Question.find({
      skill,
      _id: { $nin: askedArray },
    });

    if (questions.length === 0) {
      return res.status(404).json({ message: "No more questions available" });
    }

    // Pick question where difficulty is closest to theta
    const best = questions.reduce((prev, curr) => {
      return Math.abs(curr.difficulty - thetaNum) <
        Math.abs(prev.difficulty - thetaNum)
        ? curr
        : prev;
    });

    res.json(best);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// POST /api/assessment/submit — submit answer & get updated theta
const submitAnswer = async (req, res) => {
  try {
    const { theta, questionId, selectedAnswer } = req.body;

    const question = await Question.findById(questionId);
    if (!question)
      return res.status(404).json({ message: "Question not found" });

    const correct = selectedAnswer === question.correctAnswer;
    const newTheta = updateTheta(
      parseFloat(theta),
      correct,
      question.discrimination,
      question.difficulty,
    );

    res.json({ correct, newTheta, correctAnswer: question.correctAnswer });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// POST /api/assessment/save — save completed assessment
const saveAssessment = async (req, res) => {
  try {
    const {
      studentId,
      jobRole,
      questions,
      abilityScore,
      totalQuestions,
      correctCount,
    } = req.body;
    const result = await Assessment.create({
      studentId,
      jobRole,
      questions,
      abilityScore,
      totalQuestions,
      correctCount,
    });
    res.status(201).json({ message: "Assessment saved", data: result });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/assessment/:studentId — get history
const getAssessmentHistory = async (req, res) => {
  try {
    const data = await Assessment.find({
      studentId: req.params.studentId,
    }).sort({ completedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// POST /api/assessment/seed — seed questions (dev only)
const seedQuestions = async (req, res) => {
  try {
    await Question.deleteMany({});
    const questions = [
      // DSA
      {
        questionText: "What is the time complexity of binary search?",
        options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
        correctAnswer: "O(log n)",
        difficulty: -1,
        discrimination: 1.2,
        skill: "DSA",
      },
      {
        questionText: "Which data structure uses LIFO?",
        options: ["Queue", "Stack", "Tree", "Graph"],
        correctAnswer: "Stack",
        difficulty: -2,
        discrimination: 1.0,
        skill: "DSA",
      },
      {
        questionText: "What is the worst case of quicksort?",
        options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
        correctAnswer: "O(n²)",
        difficulty: 1,
        discrimination: 1.3,
        skill: "DSA",
      },
      {
        questionText: "Which traversal visits root last?",
        options: ["Inorder", "Preorder", "Postorder", "BFS"],
        correctAnswer: "Postorder",
        difficulty: 0,
        discrimination: 1.1,
        skill: "DSA",
      },
      {
        questionText: "What is amortized complexity of dynamic array push?",
        options: ["O(n)", "O(1)", "O(log n)", "O(n²)"],
        correctAnswer: "O(1)",
        difficulty: 2,
        discrimination: 1.4,
        skill: "DSA",
      },
      // OOP
      {
        questionText: "What is encapsulation?",
        options: [
          "Hiding data",
          "Inheriting class",
          "Overloading",
          "Polymorphism",
        ],
        correctAnswer: "Hiding data",
        difficulty: -2,
        discrimination: 1.0,
        skill: "OOP",
      },
      {
        questionText: "Which keyword prevents inheritance in Java?",
        options: ["static", "final", "private", "abstract"],
        correctAnswer: "final",
        difficulty: 0,
        discrimination: 1.2,
        skill: "OOP",
      },
      {
        questionText: "What is method overriding?",
        options: [
          "Same method name different params",
          "Redefining parent method in child",
          "Multiple constructors",
          "Static binding",
        ],
        correctAnswer: "Redefining parent method in child",
        difficulty: -1,
        discrimination: 1.1,
        skill: "OOP",
      },
      {
        questionText: "Which OOP concept is achieved via interfaces?",
        options: [
          "Encapsulation",
          "Abstraction",
          "Inheritance",
          "Polymorphism",
        ],
        correctAnswer: "Abstraction",
        difficulty: 1,
        discrimination: 1.3,
        skill: "OOP",
      },
      {
        questionText: "What is the diamond problem?",
        options: [
          "Single inheritance issue",
          "Multiple inheritance ambiguity",
          "Interface conflict",
          "Abstract class error",
        ],
        correctAnswer: "Multiple inheritance ambiguity",
        difficulty: 2,
        discrimination: 1.5,
        skill: "OOP",
      },
    ];
    await Question.insertMany(questions);
    res.json({ message: "Questions seeded", count: questions.length });
  } catch (err) {
    res.status(500).json({ message: "Seed error", error: err.message });
  }
};

module.exports = {
  getNextQuestion,
  submitAnswer,
  saveAssessment,
  getAssessmentHistory,
  seedQuestions,
};
