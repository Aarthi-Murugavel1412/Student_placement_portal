import { useState, useEffect } from "react";
import axios from "axios";

const PROFICIENCY_COLORS = {
  Beginner: { bg: "bg-green-100", text: "text-green-700", bar: "bg-green-500" },
  Intermediate: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    bar: "bg-yellow-500",
  },
  Advanced: {
    bg: "bg-orange-100",
    text: "text-orange-700",
    bar: "bg-orange-500",
  },
  Expert: { bg: "bg-red-100", text: "text-red-700", bar: "bg-red-500" },
};

export default function ExpertiseScore() {
  const [scores, setScores] = useState([]);
  const [allScores, setAllScores] = useState([]);
  const [activeTab, setActiveTab] = useState("my");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMyScores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMyScores = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/scoring/my-scores",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setScores(res.data.scores);
    } catch (err) {
      console.error("Fetch scores error");
    }
  };

  const fetchAllScores = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/scoring/all-scores",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAllScores(res.data.scores);
    } catch (err) {
      setError("Access denied!");
    }
  };

  const handleCalculateAll = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/scoring/calculate-all",
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSuccess(res.data.message);
      fetchMyScores();
    } catch (err) {
      setError(err.response?.data?.message || "Calculation failed!");
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError("");
    if (tab === "all") fetchAllScores();
    else fetchMyScores();
  };

  const displayScores = activeTab === "my" ? scores : allScores;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            🏆 Expertise Score Dashboard
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Scores based on Quiz + Evidence + Self Declaration
          </p>

          <button
            onClick={() => window.history.back()}
            className="mb-4 text-blue-600 text-sm hover:underline"
          >
            ← Back to Dashboard
          </button>

          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">
              ❌ {error}
            </div>
          )}
          {success && (
            <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4 text-sm">
              ✅ {success}
            </div>
          )}

          {/* Score Formula */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-bold text-blue-700 mb-2">
              📊 Score Calculation Formula:
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded-lg p-2">
                <p className="text-lg font-bold text-blue-600">50%</p>
                <p className="text-xs text-gray-600">Quiz Score</p>
              </div>
              <div className="bg-white rounded-lg p-2">
                <p className="text-lg font-bold text-green-600">30%</p>
                <p className="text-xs text-gray-600">Evidence Score</p>
              </div>
              <div className="bg-white rounded-lg p-2">
                <p className="text-lg font-bold text-orange-600">20%</p>
                <p className="text-xs text-gray-600">Self Declaration</p>
              </div>
            </div>
          </div>

          {/* Calculate Button */}
          <button
            onClick={handleCalculateAll}
            disabled={loading}
            className="w-full mb-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? "Calculating..." : "🔄 Calculate All My Scores"}
          </button>

          {/* Tabs */}
          <div className="flex space-x-2 mb-6">
            <button
              onClick={() => handleTabChange("my")}
              className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                activeTab === "my"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              My Scores
            </button>
            {user?.role === "tnp_officer" && (
              <button
                onClick={() => handleTabChange("all")}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                  activeTab === "all"
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                All Students
              </button>
            )}
          </div>

          {/* Scores List */}
          {displayScores.length === 0 ? (
            <p className="text-center text-gray-400 text-sm">
              No scores yet! Click Calculate button first.
            </p>
          ) : (
            <div className="space-y-4">
              {displayScores.map((score) => {
                const colors = PROFICIENCY_COLORS[score.final_proficiency];
                return (
                  <div
                    key={score._id}
                    className="border rounded-lg p-4 bg-gray-50"
                  >
                    {/* Header */}
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {score.skill_name}
                          {score.is_verified && (
                            <span className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                              ✅ Verified
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500">
                          {score.category_name}
                          {activeTab === "all" && ` | ${score.user_email}`}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-bold px-3 py-1 rounded-full ${colors.bg} ${colors.text}`}
                      >
                        {score.final_proficiency}
                      </span>
                    </div>

                    {/* Total Score Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Total Score</span>
                        <span className="font-bold">
                          {score.total_score}/100
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`${colors.bar} h-3 rounded-full transition-all`}
                          style={{ width: `${score.total_score}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Score Breakdown */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-white rounded-lg p-2 border">
                        <p className="text-sm font-bold text-blue-600">
                          {score.quiz_score}
                        </p>
                        <p className="text-xs text-gray-500">Quiz (50%)</p>
                        <p className="text-xs font-medium text-blue-500">
                          = {Math.round(score.quiz_score * 0.5)} pts
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-2 border">
                        <p className="text-sm font-bold text-green-600">
                          {score.evidence_score}
                        </p>
                        <p className="text-xs text-gray-500">Evidence (30%)</p>
                        <p className="text-xs font-medium text-green-500">
                          = {Math.round(score.evidence_score * 0.3)} pts
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-2 border">
                        <p className="text-sm font-bold text-orange-600">
                          {score.self_score}
                        </p>
                        <p className="text-xs text-gray-500">Self (20%)</p>
                        <p className="text-xs font-medium text-orange-500">
                          = {Math.round(score.self_score * 0.2)} pts
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-gray-400 mt-2 text-right">
                      Last calculated:{" "}
                      {new Date(score.calculated_at).toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
