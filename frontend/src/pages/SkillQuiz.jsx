import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function SkillQuiz() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const skillName = urlParams.get("skill");
  const level = urlParams.get("level");
  const categoryName = urlParams.get("category");

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (skillName && level) fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timer countdown
  useEffect(() => {
    if (questions.length > 0 && !result && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (timeLeft === 0 && !result && questions.length > 0) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, questions, result]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:5000/api/quiz/questions/${skillName}/${level}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setQuestions(res.data.questions);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "No questions found! Ask TNP Officer to seed questions first.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, option) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      const unanswered = questions.length - Object.keys(answers).length;
      if (
        !window.confirm(
          `You have ${unanswered} unanswered questions. Submit anyway?`,
        )
      ) {
        return;
      }
    }

    setLoading(true);
    try {
      const formattedAnswers = questions.map((q) => ({
        question_id: q._id,
        selected_answer: answers[q._id] || "a",
      }));

      const res = await axios.post(
        "http://localhost:5000/api/quiz/submit",
        {
          skill_name: skillName,
          proficiency_level: level,
          category_name: categoryName,
          answers: formattedAnswers,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setResult(res.data);

      // Auto-generate recommendations from latest skill gap after quiz
      try {
        const studentId = JSON.parse(localStorage.getItem("user"))?._id;
        const gapRes = await axios.get(
          `http://localhost:5000/api/skillgap/${studentId}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        const latestGap = gapRes.data?.[0];
        if (latestGap) {
          await axios.post(
            "http://localhost:5000/api/recommendations/generate",
            {
              studentId,
              jobRole: latestGap.jobRole,
              skillGaps: latestGap.skills,
            },
            { headers: { Authorization: `Bearer ${token}` } },
          );
        }
      } catch (_) {
        // Recommendation generation is best-effort — don't block result
      }
    } catch (err) {
      setError("Failed to submit quiz!");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // ─────────────────────────────────────
  // RESULT SCREEN
  // ─────────────────────────────────────
  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white shadow-lg rounded-2xl p-8">
            {/* Result Header */}
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">{result.passed ? "🎉" : "😔"}</div>
              <h1
                className={`text-2xl font-bold ${
                  result.passed ? "text-green-600" : "text-red-600"
                }`}
              >
                {result.passed ? "Quiz Passed!" : "Quiz Failed!"}
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                {skillName} — {level}
              </p>
            </div>

            {/* Score Card */}
            <div
              className={`rounded-xl p-6 mb-6 text-center ${
                result.passed
                  ? "bg-green-50 border border-green-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <p className="text-5xl font-bold text-gray-800 mb-2">
                {result.score}%
              </p>
              <p className="text-gray-600 text-sm">
                {result.correct} correct out of {result.total} questions
              </p>

              <div className="mt-3">
                <span
                  className={`px-4 py-1 rounded-full text-sm font-bold ${
                    result.passed
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {result.passed ? "✅ Skill Verified!" : "❌ Not Verified"}
                </span>
              </div>

              <p className="text-sm text-gray-600 mt-3">
                Your Proficiency Level:
                <strong className="ml-1 text-blue-600">
                  {result.actual_proficiency}
                </strong>
              </p>

              {/* Score bar */}
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all ${
                      result.score >= 80
                        ? "bg-red-500"
                        : result.score >= 60
                          ? "bg-orange-500"
                          : result.score >= 40
                            ? "bg-yellow-500"
                            : "bg-green-500"
                    }`}
                    style={{ width: `${result.score}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0%</span>
                  <span>Pass: 60%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            {/* Proficiency Guide */}
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <p className="text-xs font-bold text-blue-700 mb-2">
                📊 Score Guide:
              </p>
              <div className="grid grid-cols-4 gap-1 text-center">
                {[
                  {
                    range: "0-39%",
                    level: "Beginner",
                    color: "bg-green-100 text-green-700",
                  },
                  {
                    range: "40-59%",
                    level: "Intermediate",
                    color: "bg-yellow-100 text-yellow-700",
                  },
                  {
                    range: "60-79%",
                    level: "Advanced",
                    color: "bg-orange-100 text-orange-700",
                  },
                  {
                    range: "80-100%",
                    level: "Expert",
                    color: "bg-red-100 text-red-700",
                  },
                ].map((item) => (
                  <div
                    key={item.level}
                    className={`p-2 rounded-lg text-xs ${item.color} ${
                      result.actual_proficiency === item.level
                        ? "ring-2 ring-blue-500"
                        : ""
                    }`}
                  >
                    <p className="font-bold">{item.level}</p>
                    <p>{item.range}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Question Review */}
            <h3 className="font-bold text-gray-700 mb-3">
              📋 Question Review:
            </h3>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {result.results.map(
                (r, i) =>
                  r && (
                    <div
                      key={i}
                      className={`p-3 rounded-lg border ${
                        r.is_correct
                          ? "bg-green-50 border-green-200"
                          : "bg-red-50 border-red-200"
                      }`}
                    >
                      <p className="text-sm font-medium text-gray-800 mb-1">
                        {i + 1}. {r.question}
                      </p>
                      <div className="flex space-x-3 text-xs">
                        <span
                          className={
                            r.is_correct ? "text-green-600" : "text-red-600"
                          }
                        >
                          Your answer:{" "}
                          <strong>{r.selected?.toUpperCase()}</strong>
                        </span>
                        {!r.is_correct && (
                          <span className="text-green-600">
                            Correct:{" "}
                            <strong>{r.correct_answer?.toUpperCase()}</strong>
                          </span>
                        )}
                      </div>
                      {r.explanation && (
                        <p className="text-xs text-gray-500 mt-1 italic">
                          💡 {r.explanation}
                        </p>
                      )}
                    </div>
                  ),
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col space-y-2 mt-6">
              <div className="flex space-x-3">
                <button
                  onClick={() => navigate("/expertise-form")}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
                >
                  🎯 Back to Skills
                </button>
                <button
                  onClick={() => navigate("/progress")}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition"
                >
                  📊 Analytics
                </button>
              </div>
              <button
                onClick={() => navigate("/recommendations")}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 rounded-lg transition"
              >
                💡 View Course Recommendations
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────
  // QUIZ SCREEN
  // ─────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Quiz Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-xl font-bold text-blue-700">
                🎯 {skillName} Quiz
              </h1>
              <p className="text-sm text-gray-500">
                Level: <strong>{level}</strong> | Category:{" "}
                <strong>{categoryName}</strong>
              </p>
            </div>
            {/* Timer */}
            <div
              className={`text-lg font-bold px-4 py-2 rounded-lg ${
                timeLeft < 60
                  ? "bg-red-100 text-red-600 animate-pulse"
                  : "bg-blue-100 text-blue-600"
              }`}
            >
              ⏱️ {formatTime(timeLeft)}
            </div>
          </div>

          {error && (
            <div className="bg-red-100 text-red-600 p-4 rounded-lg mb-4 text-sm">
              ❌ {error}
              <div className="mt-2">
                <button
                  onClick={() => window.history.back()}
                  className="text-blue-600 hover:underline text-xs"
                >
                  ← Go Back
                </button>
              </div>
            </div>
          )}

          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm">Loading questions...</p>
            </div>
          )}

          {questions.length > 0 && !loading && (
            <>
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>
                    Question {currentQ + 1} of {questions.length}
                  </span>
                  <span className="text-green-600">
                    {Object.keys(answers).length} answered
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{
                      width: `${((currentQ + 1) / questions.length) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>

              {/* Question Card */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <p className="font-semibold text-gray-800 text-base mb-4">
                  Q{currentQ + 1}. {questions[currentQ].question}
                </p>

                {/* Options */}
                <div className="space-y-3">
                  {Object.entries(questions[currentQ].options).map(
                    ([key, value]) => (
                      <button
                        key={key}
                        onClick={() =>
                          handleAnswer(questions[currentQ]._id, key)
                        }
                        className={`w-full text-left p-3 rounded-lg border-2 transition text-sm ${
                          answers[questions[currentQ]._id] === key
                            ? "border-blue-500 bg-blue-50 text-blue-700 font-medium"
                            : "border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50"
                        }`}
                      >
                        <span className="font-bold mr-2 text-blue-600">
                          {key.toUpperCase()}.
                        </span>
                        {value}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex space-x-3 mb-4">
                <button
                  onClick={() => setCurrentQ((q) => Math.max(0, q - 1))}
                  disabled={currentQ === 0}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 rounded-lg transition disabled:opacity-40"
                >
                  ← Previous
                </button>

                {currentQ < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentQ((q) => q + 1)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition"
                  >
                    {loading ? "Submitting..." : "✅ Submit Quiz"}
                  </button>
                )}
              </div>

              {/* Question Number Navigator */}
              <div>
                <p className="text-xs text-gray-500 mb-2">Jump to question:</p>
                <div className="flex flex-wrap gap-2">
                  {questions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentQ(i)}
                      className={`w-8 h-8 rounded-full text-xs font-bold transition ${
                        currentQ === i
                          ? "bg-blue-600 text-white"
                          : answers[q._id]
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  🟢 Answered | 🔵 Current | ⚪ Not answered
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
