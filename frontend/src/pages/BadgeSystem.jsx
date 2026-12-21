import { useState, useEffect } from "react";
import axios from "axios";

const BADGE_COLORS = {
  expert: "bg-red-100 text-red-700 border-red-300",
  advanced: "bg-orange-100 text-orange-700 border-orange-300",
  intermediate: "bg-yellow-100 text-yellow-700 border-yellow-300",
  beginner: "bg-green-100 text-green-700 border-green-300",
  quiz_verified: "bg-blue-100 text-blue-700 border-blue-300",
  certified: "bg-purple-100 text-purple-700 border-purple-300",
  document_verified: "bg-teal-100 text-teal-700 border-teal-300",
};

export default function BadgeSystem() {
  const [groupedBadges, setGroupedBadges] = useState([]);
  const [allBadges, setAllBadges] = useState([]);
  const [totalBadges, setTotalBadges] = useState(0);
  const [activeTab, setActiveTab] = useState("my");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMyBadges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMyBadges = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/badges/my-badges",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setGroupedBadges(res.data.grouped_badges);
      setTotalBadges(res.data.total_badges);
    } catch (err) {
      setError("No badges found! Generate badges first.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllBadges = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/badges/all-badges",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAllBadges(res.data.grouped_badges);
    } catch (err) {
      setError("Access denied!");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateBadges = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/badges/generate",
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSuccess(res.data.message);
      fetchMyBadges();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate badges!");
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError("");
    if (tab === "all") fetchAllBadges();
    else fetchMyBadges();
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            🏅 Verified Badge System
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Badges earned through quiz, certification & document verification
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

          {/* Generate Button */}
          <button
            onClick={handleGenerateBadges}
            disabled={loading}
            className="w-full mb-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? "Generating..." : "🏅 Generate My Badges"}
          </button>

          {/* Total Badges */}
          {totalBadges > 0 && (
            <div className="bg-blue-50 rounded-xl p-4 text-center mb-6">
              <p className="text-4xl font-bold text-blue-600">{totalBadges}</p>
              <p className="text-sm text-gray-500 mt-1">Total Badges Earned</p>
            </div>
          )}

          {/* Badge Legend */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-xs font-bold text-gray-700 mb-2">
              🏅 Badge Types:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { type: "beginner", icon: "🟢", label: "Beginner" },
                { type: "intermediate", icon: "🟡", label: "Intermediate" },
                { type: "advanced", icon: "🟠", label: "Advanced" },
                { type: "expert", icon: "🔴", label: "Expert" },
                { type: "quiz_verified", icon: "✅", label: "Quiz Verified" },
                { type: "certified", icon: "🏆", label: "Certified" },
                {
                  type: "document_verified",
                  icon: "📄",
                  label: "Doc Verified",
                },
              ].map((b) => (
                <span
                  key={b.type}
                  className={`text-xs px-2 py-1 rounded-full border ${BADGE_COLORS[b.type]}`}
                >
                  {b.icon} {b.label}
                </span>
              ))}
            </div>
          </div>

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
              My Badges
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

          {loading && (
            <p className="text-center text-gray-400 text-sm">Loading...</p>
          )}

          {/* MY BADGES */}
          {activeTab === "my" && !loading && (
            <div>
              {groupedBadges.length === 0 ? (
                <p className="text-center text-gray-400 text-sm">
                  No badges yet! Fill expertise form and take quizzes first.
                </p>
              ) : (
                <div className="space-y-4">
                  {groupedBadges.map((group) => (
                    <div
                      key={group.skill_name}
                      className="border rounded-lg p-4 bg-gray-50"
                    >
                      {/* Skill Name */}
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {group.skill_name}
                          </p>
                          <p className="text-xs text-blue-600">
                            {group.category_name}
                          </p>
                        </div>
                        <span className="text-xs text-gray-400">
                          {group.badges.length} badges
                        </span>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-2">
                        {group.badges.map((badge, i) => (
                          <div
                            key={i}
                            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full border text-xs font-medium ${BADGE_COLORS[badge.badge_type]}`}
                          >
                            <span>{badge.badge_icon}</span>
                            <span>{badge.badge_label}</span>
                            {badge.quiz_score > 0 && (
                              <span className="opacity-70">
                                ({badge.quiz_score}%)
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Earned date */}
                      <p className="text-xs text-gray-400 mt-2">
                        Earned:{" "}
                        {new Date(
                          group.badges[0]?.earned_at,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ALL BADGES - TNP Officer */}
          {activeTab === "all" && !loading && (
            <div className="space-y-4">
              {allBadges.map((userBadges, i) => (
                <div key={i} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-3">
                    <p className="font-semibold text-gray-800">
                      📧 {userBadges.user_email}
                    </p>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-bold">
                      {userBadges.total_badges} badges
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {userBadges.badges.map((badge, j) => (
                      <span
                        key={j}
                        className={`text-xs px-2 py-0.5 rounded-full border ${BADGE_COLORS[badge.badge_type]}`}
                      >
                        {badge.badge_icon} {badge.skill_name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {allBadges.length === 0 && (
                <p className="text-center text-gray-400 text-sm">
                  No badges found!
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
