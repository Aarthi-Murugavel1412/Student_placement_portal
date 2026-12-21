import { useState, useEffect } from "react";
import axios from "axios";

const LEVEL_COLORS = {
  beginner: {
    bg: "bg-green-100",
    text: "text-green-700",
    border: "border-green-300",
    badge: "bg-green-500",
  },
  intermediate: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    border: "border-yellow-300",
    badge: "bg-yellow-500",
  },
  advanced: {
    bg: "bg-orange-100",
    text: "text-orange-700",
    border: "border-orange-300",
    badge: "bg-orange-500",
  },
  expert: {
    bg: "bg-red-100",
    text: "text-red-700",
    border: "border-red-300",
    badge: "bg-red-500",
  },
};

export default function ProficiencyStandards() {
  const [standards, setStandards] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchStandards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchStandards = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/proficiency/standards",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setStandards(res.data.standards);
      if (res.data.standards.length > 0) {
        setSelected(res.data.standards[0]);
      }
    } catch (err) {
      setError("Failed to load standards. Seed data first!");
    }
  };

  const handleSeedStandards = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/proficiency/seed-standards",
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSuccess(res.data.message);
      fetchStandards();
    } catch (err) {
      setError(err.response?.data?.message || "Seed failed");
    } finally {
      setLoading(false);
    }
  };

  const filteredStandards = standards.filter(
    (s) =>
      s.skill_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category_name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            📊 Proficiency Level Standards
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Industry-aligned skill benchmarks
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

          {/* Seed Button for TNP Officer */}
          {user?.role === "tnp_officer" && (
            <button
              onClick={handleSeedStandards}
              disabled={loading}
              className="w-full mb-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
            >
              {loading
                ? "Seeding..."
                : "🌱 Seed Industry Proficiency Standards"}
            </button>
          )}

          {/* Search */}
          <input
            type="text"
            placeholder="🔍 Search skill or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          {standards.length === 0 ? (
            <p className="text-center text-gray-400 text-sm">
              No standards found!{" "}
              {user?.role === "tnp_officer"
                ? "Click seed button above."
                : "Ask TNP Officer to seed standards."}
            </p>
          ) : (
            <div className="flex gap-4">
              {/* Left: Skills List */}
              <div className="w-1/3">
                <h3 className="font-bold text-gray-700 mb-2 text-sm">
                  Skills ({filteredStandards.length})
                </h3>
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  {filteredStandards.map((standard) => (
                    <button
                      key={standard._id}
                      onClick={() => setSelected(standard)}
                      className={`w-full text-left p-3 rounded-lg text-sm transition ${
                        selected?._id === standard._id
                          ? "bg-blue-600 text-white"
                          : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <p className="font-medium">{standard.skill_name}</p>
                      <p
                        className={`text-xs ${selected?._id === standard._id ? "text-blue-200" : "text-gray-400"}`}
                      >
                        {standard.category_name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Standard Details */}
              {selected && (
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-1">
                    {selected.skill_name}
                  </h3>
                  <p className="text-xs text-blue-600 mb-4">
                    {selected.category_name}
                  </p>

                  <div className="space-y-3">
                    {Object.entries(selected.levels).map(([key, level]) => {
                      const colors = LEVEL_COLORS[key];
                      return (
                        <div
                          key={key}
                          className={`border ${colors.border} rounded-lg p-4 ${colors.bg}`}
                        >
                          {/* Level Header */}
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span
                                className={`${colors.badge} text-white text-xs px-2 py-0.5 rounded-full font-bold`}
                              >
                                {level.label}
                              </span>
                              <span
                                className={`text-xs ${colors.text} font-medium`}
                              >
                                Score: {level.score_range.min} -{" "}
                                {level.score_range.max}
                              </span>
                            </div>
                            <span className={`text-xs ${colors.text}`}>
                              {level.typical_role}
                            </span>
                          </div>

                          {/* Description */}
                          <p className={`text-xs ${colors.text} mb-2`}>
                            {level.description}
                          </p>

                          {/* Industry Benchmark */}
                          <p
                            className={`text-xs font-medium ${colors.text} mb-2`}
                          >
                            🏭 {level.industry_benchmark}
                          </p>

                          {/* Expected Skills */}
                          <div className="flex flex-wrap gap-1">
                            {level.expected_skills.map((skill, i) => (
                              <span
                                key={i}
                                className={`text-xs px-2 py-0.5 rounded-full bg-white ${colors.text} border ${colors.border}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
