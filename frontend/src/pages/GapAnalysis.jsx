import { useState, useEffect } from "react";
import axios from "axios";

const READINESS_COLORS = {
  "Not Ready": { bg: "bg-red-100", text: "text-red-700", bar: "bg-red-500" },
  "Beginner Ready": {
    bg: "bg-orange-100",
    text: "text-orange-700",
    bar: "bg-orange-500",
  },
  "Partially Ready": {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    bar: "bg-yellow-500",
  },
  "Almost Ready": {
    bg: "bg-blue-100",
    text: "text-blue-700",
    bar: "bg-blue-500",
  },
  "Job Ready": {
    bg: "bg-green-100",
    text: "text-green-700",
    bar: "bg-green-500",
  },
};

const PRIORITY_COLORS = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

export default function GapAnalysis() {
  const urlParams = new URLSearchParams(window.location.search);
  const roleId = urlParams.get("roleId");

  const [jobRoles, setJobRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(roleId || "");
  const [analysis, setAnalysis] = useState(null);
  const [myAnalyses, setMyAnalyses] = useState([]);
  const [allAnalyses, setAllAnalyses] = useState([]);
  const [activeTab, setActiveTab] = useState("analyze");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchJobRoles();
    fetchMyAnalyses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-analyze when roleId is provided from URL
  useEffect(() => {
    if (roleId && jobRoles.length > 0) {
      setSelectedRole(roleId);
      handleAnalyze(roleId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId, jobRoles]);

  const fetchJobRoles = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/jobroles/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobRoles(res.data.jobRoles);
    } catch (err) {
      console.error("Fetch error");
    }
  };

  const fetchMyAnalyses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/gap/my-analyses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyAnalyses(res.data.analyses);
    } catch (err) {
      console.error("Fetch analyses error");
    }
  };

  const fetchAllAnalyses = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/gap/all-analyses",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAllAnalyses(res.data.analyses);
    } catch (err) {
      setError("Access denied!");
    }
  };

  const handleAnalyze = async (id) => {
    const roleIdToUse = id || selectedRole;
    if (!roleIdToUse) {
      setError("Please select a job role!");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await axios.post(
        `http://localhost:5000/api/gap/analyze/${roleIdToUse}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAnalysis(res.data.analysis);
      fetchMyAnalyses();
    } catch (err) {
      setError(err.response?.data?.message || "Analysis failed!");
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError("");
    if (tab === "all") fetchAllAnalyses();
    else if (tab === "history") fetchMyAnalyses();
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            📊 Skill Gap Analysis
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Identify gaps between your skills and job requirements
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

          {/* Tabs */}
          <div className="flex space-x-2 mb-6">
            {[
              { key: "analyze", label: "🔍 Analyze" },
              { key: "history", label: "📋 My Analyses" },
              user?.role === "tnp_officer" && {
                key: "all",
                label: "👥 All Students",
              },
            ]
              .filter(Boolean)
              .map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                    activeTab === tab.key
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
          </div>

          {/* ANALYZE TAB */}
          {activeTab === "analyze" && (
            <div>
              {/* Select Job Role */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Job Role to Analyze:
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">-- Select Job Role --</option>
                  {jobRoles.map((role) => (
                    <option key={role._id} value={role._id}>
                      {role.role_title} ({role.experience_level})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => handleAnalyze()}
                disabled={loading || !selectedRole}
                className="w-full mb-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50"
              >
                {loading ? "Analyzing..." : "🔍 Analyze My Gap"}
              </button>

              {/* Analysis Result */}
              {analysis && (
                <div>
                  {/* Readiness Card */}
                  <div
                    className={`rounded-xl p-6 text-center mb-6 ${READINESS_COLORS[analysis.readiness_level].bg}`}
                  >
                    <p className="text-4xl font-bold text-gray-800 mb-1">
                      {analysis.overall_match}%
                    </p>
                    <p className="text-sm text-gray-600 mb-3">
                      Overall Match for {analysis.role_title}
                    </p>
                    <span
                      className={`px-4 py-1 rounded-full text-sm font-bold ${READINESS_COLORS[analysis.readiness_level].bg} ${READINESS_COLORS[analysis.readiness_level].text}`}
                    >
                      {analysis.readiness_level}
                    </span>

                    {/* Match Bar */}
                    <div className="mt-4">
                      <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                          className={`${READINESS_COLORS[analysis.readiness_level].bar} h-4 rounded-full transition-all`}
                          style={{ width: `${analysis.overall_match}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Critical Gaps */}
                  {analysis.critical_gaps.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-bold text-red-600 mb-3">
                        🚨 Critical Gaps (Must Have Skills):
                      </h3>
                      <div className="space-y-2">
                        {analysis.critical_gaps.map((gap, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between bg-red-50 border border-red-200 p-3 rounded-lg"
                          >
                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                {gap.skill_name}
                              </p>
                              <p className="text-xs text-gray-500">
                                Gap Score: {gap.gap_score} points
                              </p>
                            </div>
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-bold ${PRIORITY_COLORS[gap.priority]}`}
                            >
                              {gap.priority} Priority
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* All Skill Gaps */}
                  <h3 className="font-bold text-gray-700 mb-3">
                    📋 Skill-by-Skill Analysis:
                  </h3>
                  <div className="space-y-3">
                    {analysis.skill_gaps.map((gap, i) => (
                      <div
                        key={i}
                        className={`border rounded-lg p-3 ${
                          gap.is_met
                            ? "bg-green-50 border-green-200"
                            : "bg-red-50 border-red-200"
                        }`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {gap.skill_name}
                              {gap.is_met && (
                                <span className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                                  ✅ Met
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500">
                              {gap.category_name}
                            </p>
                          </div>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              gap.importance === "Must Have"
                                ? "bg-red-100 text-red-700"
                                : gap.importance === "Good to Have"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-green-100 text-green-700"
                            }`}
                          >
                            {gap.importance}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-xs text-center">
                          <div className="bg-white rounded p-1">
                            <p className="font-bold text-blue-600">
                              {gap.required_proficiency}
                            </p>
                            <p className="text-gray-400">Required</p>
                          </div>
                          <div className="bg-white rounded p-1">
                            <p
                              className={`font-bold ${
                                gap.current_proficiency === "None"
                                  ? "text-red-500"
                                  : "text-green-600"
                              }`}
                            >
                              {gap.current_proficiency}
                            </p>
                            <p className="text-gray-400">Current</p>
                          </div>
                          <div className="bg-white rounded p-1">
                            <p
                              className={`font-bold ${
                                gap.gap_score === 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {gap.gap_score === 0
                                ? "✅ 0"
                                : `-${gap.gap_score}`}
                            </p>
                            <p className="text-gray-400">Gap</p>
                          </div>
                        </div>

                        {/* Gap Progress Bar */}
                        {!gap.is_met && (
                          <div className="mt-2">
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                              <div
                                className="bg-blue-500 h-1.5 rounded-full"
                                style={{
                                  width: `${100 - gap.gap_percentage}%`,
                                }}
                              ></div>
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {100 - gap.gap_percentage}% complete
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Recommendation Button */}
                  <button
                    onClick={() =>
                      (window.location.href = `/recommendations?roleId=${analysis.job_role_id}`)
                    }
                    className="mt-6 w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
                  >
                    🎯 Get Recommendations to Fill Gaps
                  </button>
                </div>
              )}
            </div>
          )}

          {/* MY ANALYSES TAB */}
          {activeTab === "history" && (
            <div className="space-y-4">
              {myAnalyses.length === 0 ? (
                <p className="text-center text-gray-400 text-sm">
                  No analyses yet! Run gap analysis first.
                </p>
              ) : (
                myAnalyses.map((a) => {
                  const colors = READINESS_COLORS[a.readiness_level];
                  return (
                    <div
                      key={a._id}
                      className="border rounded-lg p-4 bg-gray-50"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {a.role_title}
                          </p>
                          <p className="text-xs text-gray-400">
                            Analyzed:{" "}
                            {new Date(a.analyzed_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-700">
                            {a.overall_match}%
                          </p>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors.bg} ${colors.text}`}
                          >
                            {a.readiness_level}
                          </span>
                        </div>
                      </div>

                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`${colors.bar} h-2 rounded-full`}
                          style={{ width: `${a.overall_match}%` }}
                        ></div>
                      </div>

                      <p className="text-xs text-red-600 mt-2">
                        🚨 {a.critical_gaps.length} critical gaps
                      </p>

                      <button
                        onClick={() => {
                          setSelectedRole(a.job_role_id);
                          setAnalysis(a);
                          setActiveTab("analyze");
                        }}
                        className="mt-2 w-full bg-blue-500 text-white text-xs py-1 rounded-lg"
                      >
                        View Details
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ALL ANALYSES - TNP Officer */}
          {activeTab === "all" && (
            <div className="space-y-3">
              {allAnalyses.length === 0 ? (
                <p className="text-center text-gray-400 text-sm">
                  No analyses found!
                </p>
              ) : (
                allAnalyses.map((a) => {
                  const colors = READINESS_COLORS[a.readiness_level];
                  return (
                    <div
                      key={a._id}
                      className="border rounded-lg p-3 bg-gray-50"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {a.role_title}
                          </p>
                          <p className="text-xs text-gray-400">
                            {a.analyzed_at &&
                              new Date(a.analyzed_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-700">
                            {a.overall_match}%
                          </p>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}
                          >
                            {a.readiness_level}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
