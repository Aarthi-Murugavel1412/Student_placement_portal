const express = require("express");
const router = express.Router();
const QuizQuestion = require("../models/QuizQuestion");
const ExpertiseProfile = require("../models/ExpertiseProfile");
const { authMiddleware } = require("../middleware/authMiddleware");

// GET 10 questions for a skill and level
router.get("/questions/:skillName/:level", authMiddleware, async (req, res) => {
  try {
    const { skillName, level } = req.params;

    const questions = await QuizQuestion.aggregate([
      {
        $match: {
          skill_name: skillName,
          proficiency_level: level,
        },
      },
      { $sample: { size: 10 } },
      {
        $project: {
          correct_answer: 0,
          explanation: 0,
        },
      },
    ]);

    if (questions.length === 0) {
      // Try case-insensitive fallback
      const fallbackQuestions = await QuizQuestion.aggregate([
        {
          $match: {
            skill_name: { $regex: skillName, $options: "i" },
            proficiency_level: level,
          },
        },
        { $sample: { size: 10 } },
        {
          $project: {
            correct_answer: 0,
            explanation: 0,
          },
        },
      ]);

      if (fallbackQuestions.length === 0) {
        return res.status(404).json({
          message: `No questions found for ${skillName} - ${level}. Please ask the TNP Officer to seed questions.`,
        });
      }

      return res.status(200).json({
        message: "Questions fetched!",
        skill: skillName,
        level,
        total: fallbackQuestions.length,
        questions: fallbackQuestions,
      });
    }

    res.status(200).json({
      message: "Questions fetched!",
      skill: skillName,
      level,
      total: questions.length,
      questions,
    });
  } catch (err) {
    console.error("Quiz fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// SUBMIT quiz answers
router.post("/submit", authMiddleware, async (req, res) => {
  const { skill_name, proficiency_level, category_name, answers } = req.body;

  try {
    const questionIds = answers.map((a) => a.question_id);
    const questions = await QuizQuestion.find({
      _id: { $in: questionIds },
    });

    let correct = 0;
    const results = answers.map((answer) => {
      const question = questions.find(
        (q) => q._id.toString() === answer.question_id,
      );

      if (!question) return null;

      const isCorrect = question.correct_answer === answer.selected_answer;
      if (isCorrect) correct++;

      return {
        question: question.question,
        selected: answer.selected_answer,
        correct_answer: question.correct_answer,
        is_correct: isCorrect,
        explanation: question.explanation,
      };
    });

    const total = answers.length;
    const score = Math.round((correct / total) * 100);
    const passed = score >= 60;

    // Determine actual proficiency
    let actual_proficiency = proficiency_level;
    if (score < 40) actual_proficiency = "Beginner";
    else if (score < 60) actual_proficiency = "Intermediate";
    else if (score < 80) actual_proficiency = "Advanced";
    else actual_proficiency = "Expert";

    // Update ExpertiseProfile
    const profile = await ExpertiseProfile.findOne({
      user_id: req.user.id,
    });

    if (profile) {
      const skillIndex = profile.skills.findIndex(
        (s) => s.skill_name === skill_name,
      );

      if (skillIndex !== -1) {
        profile.skills[skillIndex].quiz_score = score;
        profile.skills[skillIndex].quiz_passed = passed;
        profile.skills[skillIndex].proficiency_level = actual_proficiency;
      } else {
        profile.skills.push({
          skill_name,
          category_name,
          proficiency_level: actual_proficiency,
          quiz_score: score,
          quiz_passed: passed,
          years_of_experience: 0,
          is_certified: false,
        });
      }

      profile.updated_at = Date.now();
      await profile.save();

      // --- AUTO-UPDATE EXPERTISE SCORE ---
      const ExpertiseScore = require("../models/ExpertiseScore");
      const existingScore = await ExpertiseScore.findOne({
        user_id: req.user.id,
        skill_name: skill_name,
      });

      let currentEvidenceScore = existingScore ? existingScore.evidence_score : 0;
      let self_score =
        actual_proficiency === "Expert"
          ? 100
          : actual_proficiency === "Advanced"
            ? 75
            : actual_proficiency === "Intermediate"
              ? 50
              : 25;

      const total_score = Math.round(
        score * 0.5 + currentEvidenceScore * 0.3 + self_score * 0.2,
      );

      const final_proficiency =
        total_score >= 76
          ? "Expert"
          : total_score >= 51
            ? "Advanced"
            : total_score >= 26
              ? "Intermediate"
              : "Beginner";

      if (existingScore) {
        existingScore.quiz_score = score;
        existingScore.total_score = total_score;
        existingScore.final_proficiency = final_proficiency;
        existingScore.is_verified = true;
        existingScore.calculated_at = new Date();
        await existingScore.save();
      } else {
        await ExpertiseScore.create({
          user_id: req.user.id,
          user_email: req.user.email,
          skill_name,
          category_name,
          quiz_score: score,
          evidence_score: 0,
          self_score,
          total_score,
          final_proficiency,
          is_verified: true,
          calculated_at: new Date(),
        });
      }
    }

    res.status(200).json({
      message: passed ? "🎉 Quiz Passed!" : "❌ Quiz Failed!",
      score,
      correct,
      total,
      passed,
      actual_proficiency,
      results,
    });
  } catch (err) {
    console.error("Submit quiz error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// SEED quiz questions
router.post("/seed-questions", authMiddleware, async (req, res) => {
  try {
    // TNP check removed for easier testing

    const questions = [
      // ─────────────────────────────
      // PYTHON BEGINNER
      // ─────────────────────────────
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "What is the correct way to create a variable in Python?",
        options: { a: "var x = 5", b: "x = 5", c: "int x = 5", d: "x := 5" },
        correct_answer: "b",
        explanation: "Python uses simple assignment without type declaration",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "Which function is used to print output in Python?",
        options: {
          a: "echo()",
          b: "console.log()",
          c: "print()",
          d: "printf()",
        },
        correct_answer: "c",
        explanation: "print() is the built-in function for output",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "What data type is 10.5 in Python?",
        options: { a: "int", b: "float", c: "double", d: "decimal" },
        correct_answer: "b",
        explanation: "10.5 is a floating point number",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "How do you create a list in Python?",
        options: { a: "(1,2,3)", b: "{1,2,3}", c: "[1,2,3]", d: "<1,2,3>" },
        correct_answer: "c",
        explanation: "Lists use square brackets in Python",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "What is the correct syntax for a for loop in Python?",
        options: {
          a: "for i in range(5):",
          b: "for(i=0; i<5; i++)",
          c: "foreach i in range(5)",
          d: "loop i from 0 to 5",
        },
        correct_answer: "a",
        explanation: 'Python for loops use the "in" keyword',
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "How do you define a function in Python?",
        options: {
          a: "function myFunc():",
          b: "def myFunc():",
          c: "func myFunc():",
          d: "define myFunc():",
        },
        correct_answer: "b",
        explanation: "def keyword is used to define functions",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "What does the len() function do?",
        options: {
          a: "Returns length of a string/list",
          b: "Returns last element",
          c: "Returns largest number",
          d: "Returns level of variable",
        },
        correct_answer: "a",
        explanation: "len() returns the number of items in an object",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "What is the index of the first element in a Python list?",
        options: { a: "1", b: "-1", c: "0", d: "start" },
        correct_answer: "c",
        explanation: "Python uses zero-based indexing",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "How do you add an element to end of a list?",
        options: {
          a: "list.add()",
          b: "list.append()",
          c: "list.push()",
          d: "list.insert(0)",
        },
        correct_answer: "b",
        explanation: "append() adds an element to the end of a list",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Beginner",
        question: "Which keyword is used for conditional statements in Python?",
        options: { a: "when", b: "case", c: "if", d: "check" },
        correct_answer: "c",
        explanation: "if/elif/else are used for conditionals in Python",
      },
      // ─────────────────────────────
      // PYTHON INTERMEDIATE
      // ─────────────────────────────
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What is a decorator in Python?",
        options: {
          a: "A function that modifies another function",
          b: "A way to style Python code",
          c: "A type of loop",
          d: "A database connection method",
        },
        correct_answer: "a",
        explanation: "Decorators wrap functions to add functionality",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What does __init__ method do in a class?",
        options: {
          a: "Destroys the object",
          b: "Initializes object attributes",
          c: "Imports modules",
          d: "Creates a new class",
        },
        correct_answer: "b",
        explanation: "__init__ is the constructor called when creating objects",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What is a lambda function in Python?",
        options: {
          a: "A named function",
          b: "An anonymous single-expression function",
          c: "A recursive function",
          d: "A class method",
        },
        correct_answer: "b",
        explanation: "lambda creates anonymous functions in a single line",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What does list comprehension do?",
        options: {
          a: "Compresses a list",
          b: "Creates a list using a single line expression",
          c: "Copies a list",
          d: "Clears a list",
        },
        correct_answer: "b",
        explanation: "List comprehension: [x for x in range(10)]",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What is the difference between a list and a tuple?",
        options: {
          a: "Lists are faster",
          b: "Tuples are mutable, lists are immutable",
          c: "Lists are mutable, tuples are immutable",
          d: "No difference",
        },
        correct_answer: "c",
        explanation: "Tuples cannot be changed after creation",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "How do you handle exceptions in Python?",
        options: {
          a: "try/catch",
          b: "try/except",
          c: "try/handle",
          d: "catch/throw",
        },
        correct_answer: "b",
        explanation: "Python uses try/except for exception handling",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What does *args do in a function definition?",
        options: {
          a: "Passes keyword arguments",
          b: "Passes variable number of positional arguments",
          c: "Passes a list",
          d: "Creates a tuple",
        },
        correct_answer: "b",
        explanation: "*args allows passing any number of positional arguments",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What is inheritance in Python OOP?",
        options: {
          a: "Copying code from another file",
          b: "A class getting properties from another class",
          c: "Importing a module",
          d: "Deleting a class",
        },
        correct_answer: "b",
        explanation:
          "Inheritance allows a class to use methods of parent class",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What does the zip() function do in Python?",
        options: {
          a: "Compresses files",
          b: "Combines two iterables element-wise",
          c: "Sorts a list",
          d: "Creates a dictionary",
        },
        correct_answer: "b",
        explanation: "zip() pairs elements from multiple iterables",
      },
      {
        skill_name: "Python",
        category_name: "Programming",
        proficiency_level: "Intermediate",
        question: "What is a generator in Python?",
        options: {
          a: "A function that generates random numbers",
          b: "A function that yields values one at a time",
          c: "A class that creates objects",
          d: "A module for code generation",
        },
        correct_answer: "b",
        explanation: "Generators use yield to produce values lazily",
      },
      // ─────────────────────────────
      // REACT BEGINNER
      // ─────────────────────────────
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "What is JSX in React?",
        options: {
          a: "A database query language",
          b: "JavaScript XML - HTML-like syntax in JavaScript",
          c: "A CSS framework",
          d: "A testing library",
        },
        correct_answer: "b",
        explanation: "JSX allows writing HTML-like code inside JavaScript",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "What is a React component?",
        options: {
          a: "A CSS class",
          b: "A reusable piece of UI",
          c: "A database table",
          d: "A server endpoint",
        },
        correct_answer: "b",
        explanation: "Components are building blocks of React applications",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "What hook manages state in React?",
        options: {
          a: "useEffect",
          b: "useRef",
          c: "useState",
          d: "useContext",
        },
        correct_answer: "c",
        explanation: "useState hook manages local component state",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "What are props in React?",
        options: {
          a: "CSS properties",
          b: "Data passed from parent to child component",
          c: "Database properties",
          d: "Server configurations",
        },
        correct_answer: "b",
        explanation: "Props allow data flow from parent to child components",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "What does useEffect hook do?",
        options: {
          a: "Manages state",
          b: "Creates side effects like API calls",
          c: "Creates references",
          d: "Manages context",
        },
        correct_answer: "b",
        explanation: "useEffect runs side effects after render",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "How do you render a list in React?",
        options: {
          a: "Using for loop directly in JSX",
          b: "Using array.map()",
          c: "Using array.forEach()",
          d: "Using while loop",
        },
        correct_answer: "b",
        explanation: "map() returns JSX elements for each item",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "What is the virtual DOM in React?",
        options: {
          a: "A browser feature",
          b: "A lightweight copy of real DOM used for performance",
          c: "A CSS technique",
          d: "A server-side rendering method",
        },
        correct_answer: "b",
        explanation:
          "Virtual DOM helps React efficiently update only changed parts",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: 'What attribute replaces "class" in JSX?',
        options: {
          a: "class",
          b: "className",
          c: "cssClass",
          d: "style",
        },
        correct_answer: "b",
        explanation:
          "className is used because class is reserved in JavaScript",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "Which command creates a new React app?",
        options: {
          a: "npm init react",
          b: "react create app",
          c: "npx create-react-app",
          d: "npm react new",
        },
        correct_answer: "c",
        explanation: "create-react-app sets up a new React project",
      },
      {
        skill_name: "React",
        category_name: "Web Development",
        proficiency_level: "Beginner",
        question: "How is a default export written in React?",
        options: {
          a: "export component",
          b: "module.exports",
          c: "export default ComponentName",
          d: "exports.default",
        },
        correct_answer: "c",
        explanation: "export default is used for the main component export",
      },
      // ─────────────────────────────
      // MONGODB BEGINNER
      // ─────────────────────────────
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "What type of database is MongoDB?",
        options: {
          a: "Relational database",
          b: "Document-oriented NoSQL database",
          c: "Graph database",
          d: "Key-value store",
        },
        correct_answer: "b",
        explanation: "MongoDB stores data as JSON-like documents",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "What is a collection in MongoDB?",
        options: {
          a: "Similar to a table in SQL",
          b: "Similar to a column in SQL",
          c: "Similar to a row in SQL",
          d: "Similar to a database index",
        },
        correct_answer: "a",
        explanation: "Collections store documents similar to tables in SQL",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "What is the default port for MongoDB?",
        options: { a: "3306", b: "5432", c: "27017", d: "8080" },
        correct_answer: "c",
        explanation: "MongoDB runs on port 27017 by default",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "What format does MongoDB use to store data?",
        options: {
          a: "XML",
          b: "CSV",
          c: "BSON (Binary JSON)",
          d: "Plain text",
        },
        correct_answer: "c",
        explanation: "MongoDB stores data in BSON format internally",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "Which command inserts a document in MongoDB?",
        options: {
          a: "db.collection.add()",
          b: "db.collection.insertOne()",
          c: "db.collection.create()",
          d: "db.collection.save()",
        },
        correct_answer: "b",
        explanation: "insertOne() adds a single document to a collection",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "What is _id in MongoDB?",
        options: {
          a: "User defined primary key",
          b: "Auto-generated unique identifier for each document",
          c: "A required field name",
          d: "Index number of document",
        },
        correct_answer: "b",
        explanation: "_id is automatically created as unique identifier",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "Which command finds all documents in a collection?",
        options: {
          a: "db.collection.getAll()",
          b: "db.collection.findAll()",
          c: "db.collection.find({})",
          d: "db.collection.select()",
        },
        correct_answer: "c",
        explanation: "find({}) with empty query returns all documents",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "What is Mongoose in Node.js?",
        options: {
          a: "A MongoDB GUI tool",
          b: "An ODM library for MongoDB in Node.js",
          c: "A MongoDB cloud service",
          d: "A MongoDB backup tool",
        },
        correct_answer: "b",
        explanation: "Mongoose provides schema-based modeling for MongoDB",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "Which command deletes a document in MongoDB?",
        options: {
          a: "db.collection.remove()",
          b: "db.collection.delete()",
          c: "db.collection.deleteOne()",
          d: "db.collection.drop()",
        },
        correct_answer: "c",
        explanation: "deleteOne() removes the first matching document",
      },
      {
        skill_name: "MongoDB",
        category_name: "Database",
        proficiency_level: "Beginner",
        question: "What does NoSQL stand for?",
        options: {
          a: "No Structured Query Language",
          b: "Not Only SQL",
          c: "New SQL",
          d: "Non-relational SQL",
        },
        correct_answer: "b",
        explanation: "NoSQL means Not Only SQL",
      },
      // ─────────────────────────────
      // BIG DATA ANALYTICS
      // ─────────────────────────────
      {
        skill_name: "Big Data Analytics",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "What are the 3 Vs of Big Data?",
        options: {
          a: "Value, Variety, Volume",
          b: "Velocity, Variety, Volume",
          c: "Velocity, Video, Volume",
          d: "Value, Vector, Volume",
        },
        correct_answer: "b",
        explanation: "The original 3 Vs are Volume, Velocity, and Variety",
      },
      {
        skill_name: "Big Data Analytics",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "Which framework is most commonly used for Big Data processing?",
        options: { a: "Hadoop", b: "React", c: "Django", d: "Express" },
        correct_answer: "a",
        explanation: "Apache Hadoop is the foundational framework for Big Data",
      },
      {
        skill_name: "Big Data Analytics",
        category_name: "Advanced Technologies",
        proficiency_level: "Intermediate",
        question: "What is MapReduce?",
        options: {
          a: "A database type",
          b: "A programming model for processing large data sets",
          c: "A data visualization tool",
          d: "A security protocol",
        },
        correct_answer: "b",
        explanation:
          "MapReduce is a core component of Hadoop for distributed processing",
      },
      // ─────────────────────────────
      // IOT
      // ─────────────────────────────
      {
        skill_name: "IoT",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "What does IoT stand for?",
        options: {
          a: "Internet of Testing",
          b: "Internet of Tools",
          c: "Internet of Things",
          d: "Internal of Things",
        },
        correct_answer: "c",
        explanation: "IoT stands for Internet of Things",
      },
      {
        skill_name: "IoT",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "Which of these is a common IoT communication protocol?",
        options: { a: "MQTT", b: "FTP", c: "SMTP", d: "SSH" },
        correct_answer: "a",
        explanation:
          "MQTT (Message Queuing Telemetry Transport) is a lightweight protocol for IoT",
      },
      {
        skill_name: "IoT",
        category_name: "Advanced Technologies",
        proficiency_level: "Intermediate",
        question: "What is Edge Computing in the context of IoT?",
        options: {
          a: "Processing data near the source of generation",
          b: "Storing data in the cloud only",
          c: "Using older hardware",
          d: "Connecting to the edge of a router",
        },
        correct_answer: "a",
        explanation:
          "Edge computing reduces latency by processing data closer to devices",
      },
      // ─────────────────────────────
      // CLOUD COMPUTING
      // ─────────────────────────────
      {
        skill_name: "Cloud Computing",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "What does SaaS stand for?",
        options: {
          a: "Software as a Service",
          b: "System as a Service",
          c: "Software as a System",
          d: "Server as a Service",
        },
        correct_answer: "a",
        explanation: "SaaS stands for Software as a Service",
      },
      {
        skill_name: "Cloud Computing",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "Which of these is a popular Cloud provider?",
        options: { a: "AWS", b: "MySQL", c: "HTML", d: "Python" },
        correct_answer: "a",
        explanation: "AWS (Amazon Web Services) is a major cloud provider",
      },
      {
        skill_name: "Cloud Computing",
        category_name: "Advanced Technologies",
        proficiency_level: "Intermediate",
        question: "What is the primary benefit of Elasticity in Cloud Computing?",
        options: {
          a: "Scaling resources up and down automatically",
          b: "Making the hardware flexible",
          c: "Easier coding",
          d: "Faster internet",
        },
        correct_answer: "a",
        explanation:
          "Elasticity allows the cloud to automatically scale based on demand",
      },
      {
        skill_name: "Cloud Computing",
        category_name: "Advanced Technologies",
        proficiency_level: "Intermediate",
        question:
          "Which cloud model is used for resources shared by multiple organizations?",
        options: {
          a: "Private Cloud",
          b: "Public Cloud",
          c: "Hybrid Cloud",
          d: "Community Cloud",
        },
        correct_answer: "b",
        explanation:
          "Public Cloud resources are shared across multiple tenants/organizations",
      },
      // --- MORE BIG DATA ---
      {
        skill_name: "Big Data Analytics",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "What does HDFS stand for?",
        options: { a: "High Definition File System", b: "Hadoop Distributed File System", c: "Highly Digital File System", d: "Home Data File System" },
        correct_answer: "b",
        explanation: "HDFS is the primary storage system used by Hadoop",
      },
      {
        skill_name: "Big Data Analytics",
        category_name: "Advanced Technologies",
        proficiency_level: "Intermediate",
        question: "Which component of Hadoop is responsible for resource management?",
        options: { a: "MapReduce", b: "HDFS", c: "YARN", d: "Hive" },
        correct_answer: "c",
        explanation: "YARN (Yet Another Resource Negotiator) manages resources in a Hadoop cluster",
      },
      {
        skill_name: "Big Data Analytics",
        category_name: "Advanced Technologies",
        proficiency_level: "Advanced",
        question: "What is the primary difference between Batch processing and Stream processing?",
        options: { a: "Batch is faster", b: "Stream processes data in real-time as it arrives", c: "Batch uses more memory", d: "Stream is only for small data" },
        correct_answer: "b",
        explanation: "Stream processing handles data continuously, whereas Batch processes blocks of data at intervals",
      },
      // --- MORE IOT ---
      {
        skill_name: "IoT",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "Which sensor is used to detect the orientation of a device?",
        options: { a: "LDR", b: "Ultrasonic", c: "Gyroscope", d: "DHT11" },
        correct_answer: "c",
        explanation: "Gyroscopes measure angular velocity and orientation",
      },
      {
        skill_name: "IoT",
        category_name: "Advanced Technologies",
        proficiency_level: "Intermediate",
        question: "What is the role of an IoT Gateway?",
        options: { a: "To bridge communication between local devices and the cloud", b: "To power the devices", c: "To act as a physical lock", d: "To display data on a screen" },
        correct_answer: "a",
        explanation: "Gateways translate protocols and route data between sensors and the internet/cloud",
      },
      {
        skill_name: "IoT",
        category_name: "Advanced Technologies",
        proficiency_level: "Advanced",
        question: "Which of these is a Low Power Wide Area Network (LPWAN) technology?",
        options: { a: "Bluetooth", b: "WiFi", c: "LoRaWAN", d: "Zigbee" },
        correct_answer: "c",
        explanation: "LoRaWAN is designed for long-range, low-power communication for battery-operated devices",
      },
      // --- MORE CLOUD COMPUTING ---
      {
        skill_name: "Cloud Computing",
        category_name: "Advanced Technologies",
        proficiency_level: "Beginner",
        question: "What is IaaS?",
        options: { a: "Internet as a Service", b: "Infrastructure as a Service", c: "Information as a Service", d: "Integration as a Service" },
        correct_answer: "b",
        explanation: "IaaS provides fundamental compute, network, and storage resources over the cloud",
      },
      {
        skill_name: "Cloud Computing",
        category_name: "Advanced Technologies",
        proficiency_level: "Intermediate",
        question: "What does 'Serverless Computing' mean?",
        options: { a: "There are no servers involved", b: "You don't have to manage or provision the servers", c: "Servers are free", d: "Computing happens on the client side" },
        correct_answer: "b",
        explanation: "Serverless (like AWS Lambda) means the provider handles all server management, and you only pay for execution",
      },
      {
        skill_name: "Cloud Computing",
        category_name: "Advanced Technologies",
        proficiency_level: "Advanced",
        question: "What is a 'Cloud-Native' application?",
        options: { a: "An app built on-premise first", b: "An app specifically designed to exploit cloud scale and resilience", c: "An app that only runs on one cloud provider", d: "A simple web app" },
        correct_answer: "b",
        explanation: "Cloud-native apps use microservices, containers, and orchestration to take full advantage of cloud environments",
      },
    ];

    // Insert questions
    let inserted = 0;
    let skipped = 0;
    const skills = new Set();

    for (const q of questions) {
      const exists = await QuizQuestion.findOne({
        skill_name: q.skill_name,
        question: q.question,
      });
      if (!exists) {
        await QuizQuestion.create(q);
        inserted++;
        skills.add(`${q.skill_name} (${q.proficiency_level})`);
      } else {
        skipped++;
      }
    }

    res.status(200).json({
      message: `✅ ${inserted} quiz questions seeded successfully! (${skipped} already existed)`,
      skills: Array.from(skills),
      total_inserted: inserted,
    });
  } catch (err) {
    console.error("Seed questions error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
