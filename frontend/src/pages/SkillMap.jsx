import { useState, useEffect } from "react";
import axios from "axios";

const PROFICIENCY_COLORS = {
  Beginner: { bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500" },
  Intermediate: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    dot: "bg-yellow-500",
  },
  Advanced: {
    bg: "bg-orange-100",
    text: "text-orange-700",
    dot: "bg-orange-500",
  },
  Expert: { bg: "bg-red-100", text: "text-red-700", dot: "bg-red-500" },
};

export default function SkillMap() {
  const [skillMap, setSkillMap] = useState([]);
  const [allSkillMaps, setAllSkillMaps] = useState([]);
  const [summary, setSummary] = useState(null);
  const [activeTab, setActiveTab] = useState("my");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMySkillMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMySkillMap = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/skillmap/my-skillmap",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSkillMap(res.data.skill_map);
      setSummary(res.data.summary);
      if (res.data.skill_map.length > 0) {
        setSelectedCategory(res.data.skill_map[0]);
      }
    } catch (err) {
      setError("No skill map found! Fill expertise form first.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllSkillMaps = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/skillmap/all-skillmaps",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAllSkillMaps(res.data.skill_maps);
    } catch (err) {
      setError("Access denied!");
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError("");
    if (tab === "all") fetchAllSkillMaps();
    else fetchMySkillMap();
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            🗺️ Skill Taxonomy Map
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Real-time mapping of your skills across domains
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

          {/* Summary Cards */}
          {summary && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-blue-600">
                  {summary.total_skills}
                </p>
                <p className="text-xs text-gray-500 mt-1">Total Skills</p>
              </div>
              <div className="bg-green-50 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-green-600">
                  {summary.verified_skills}
                </p>
                <p className="text-xs text-gray-500 mt-1">Verified Skills</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-purple-600">
                  {summary.categories_covered}
                </p>
                <p className="text-xs text-gray-500 mt-1">Categories</p>
              </div>
            </div>
          )}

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
              My Skill Map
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

          {/* MY SKILL MAP */}
          {activeTab === "my" && !loading && (
            <div className="flex gap-4">
              {/* Left: Categories */}
              <div className="w-1/3">
                <h3 className="font-bold text-gray-700 mb-2 text-sm">
                  Categories
                </h3>
                <div className="space-y-1">
                  {skillMap.map((cat) => (
                    <button
                      key={cat.category}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left p-3 rounded-lg text-sm transition ${
                        selectedCategory?.category === cat.category
                          ? "bg-blue-600 text-white"
                          : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                      }`}
                    >
                      <p className="font-medium">
                        {cat.icon} {cat.category}
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${
                          selectedCategory?.category === cat.category
                            ? "text-blue-200"
                            : "text-gray-400"
                        }`}
                      >
                        {cat.verified_skills}/{cat.total_skills} verified
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Skills */}
              {selectedCategory && (
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-3">
                    {selectedCategory.icon} {selectedCategory.category} Skills
                  </h3>

                  <div className="space-y-3">
                    {selectedCategory.skills.map((skill) => {
                      const colors =
                        PROFICIENCY_COLORS[skill.actual_proficiency] ||
                        PROFICIENCY_COLORS["Beginner"];

                      return (
                        <div
                          key={skill.skill_name}
                          className="border rounded-lg p-3 bg-gray-50"
                        >
                          {/* Skill Header */}
                          <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center space-x-2">
                              <span
                                className={`w-2 h-2 rounded-full ${colors.dot}`}
                              ></span>
                              <p className="font-semibold text-gray-800 text-sm">
                                {skill.skill_name}
                              </p>
                              {skill.verified && (
                                <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                                  ✅ Verified
                                </span>
                              )}
                              {skill.is_certified && (
                                <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                                  🏆 Certified
                                </span>
                              )}
                            </div>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors.bg} ${colors.text}`}
                            >
                              {skill.actual_proficiency}
                            </span>
                          </div>

                          {/* Score Bar */}
                          {skill.quiz_score > 0 && (
                            <div className="mb-2">
                              <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Quiz Score</span>
                                <span>{skill.quiz_score}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                  className={`${colors.dot} h-1.5 rounded-full`}
                                  style={{ width: `${skill.quiz_score}%` }}
                                ></div>
                              </div>
                            </div>
                          )}

                          {/* Details */}
                          <div className="flex space-x-3 text-xs text-gray-500">
                            <span>Self: {skill.self_proficiency}</span>
                            <span>
                              Experience: {skill.years_of_experience} yrs
                            </span>
                            {skill.total_score > 0 && (
                              <span className="text-blue-600 font-medium">
                                Total: {skill.total_score}/100
                              </span>
                            )}
                          </div>

                          {/* Take Quiz Button */}
                          {!skill.verified && (
                            <button
                              onClick={() =>
                                (window.location.href = `/skill-quiz?skill=${encodeURIComponent(skill.skill_name)}&level=${skill.actual_proficiency}&category=${encodeURIComponent(selectedCategory.category)}`)
                              }
                              className="mt-2 w-full bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-1 rounded-lg transition"
                            >
                              🎯 Take Quiz to Verify
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {skillMap.length === 0 && !loading && (
                <div className="flex-1 text-center py-8">
                  <p className="text-gray-400 text-sm">No skills mapped yet!</p>
                  <button
                    onClick={() => (window.location.href = "/expertise-form")}
                    className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    Fill Expertise Form
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ALL SKILL MAPS - TNP Officer */}
          {activeTab === "all" && !loading && (
            <div className="space-y-4">
              {allSkillMaps.map((map, i) => (
                <div key={i} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="font-semibold text-gray-800">
                        {map.user?.full_name || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-500">
                        📧 {map.user?.email} | 👤 {map.user?.role}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {map.verified_skills}/{map.total_skills} verified
                      </p>
                    </div>
                  </div>

                  {/* Skills Tags */}
                  <div className="flex flex-wrap gap-1">
                    {map.skills.map((skill) => {
                      const colors =
                        PROFICIENCY_COLORS[
                          skill.actual_proficiency || skill.proficiency_level
                        ] || PROFICIENCY_COLORS["Beginner"];
                      return (
                        <span
                          key={skill.skill_name}
                          className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}
                        >
                          {skill.verified ? "✅" : ""} {skill.skill_name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}

              {allSkillMaps.length === 0 && (
                <p className="text-center text-gray-400 text-sm">
                  No skill maps found!
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
