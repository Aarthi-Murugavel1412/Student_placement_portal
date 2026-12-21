// frontend/src/pages/ProgressDashboard.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  BarChart,
  Bar,
  Cell,
} from "recharts";

const PROFICIENCY_COLOR = {
  Beginner: "#2dc653",
  Intermediate: "#f4a261",
  Advanced: "#e67e22",
  Expert: "#e63946",
};

export default function ProgressDashboard() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState([]);
  const [expertiseScores, setExpertiseScores] = useState([]);
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [recording, setRecording] = useState(false);
  const [tab, setTab] = useState("skills");
  const jobRoles = [
    "Software Engineer",
    "Data Analyst",
    "Full Stack Developer",
    "Cloud Engineer",
  ];

  const studentId = JSON.parse(localStorage.getItem("user"))?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    loadProgress();
    loadExpertiseScores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProgress = () => {
    axios
      .get(`http://localhost:5000/api/progress/${studentId}`, { headers })
      .then((res) => setProgress(res.data))
      .catch(() => {});
  };

  const loadExpertiseScores = () => {
    axios
      .get("http://localhost:5000/api/scoring/my-scores", { headers })
      .then((res) => setExpertiseScores(res.data.scores || []))
      .catch(() => {});
  };

  const handleRecord = async () => {
    setRecording(true);
    try {
      await axios.post(
        "http://localhost:5000/api/progress/record",
        { studentId, jobRole },
        { headers },
      );
      loadProgress();
      alert("✅ Progress snapshot saved!");
    } catch {
      alert(
        "❌ Error recording progress. Make sure you've completed assessments first.",
      );
    } finally {
      setRecording(false);
    }
  };

  const chartData = progress.map((p) => ({
    label: `W${p.week}/M${p.month}`,
    Readiness: p.readinessPercent,
    Assessment: p.assessmentScore,
    GapScore: p.avgGapScore,
  }));

  const latest = progress[progress.length - 1];

  // Radar data from expertise scores
  const radarData = expertiseScores.slice(0, 8).map((s) => ({
    skill: s.skill_name,
    score: s.total_score,
  }));

  // Bar colors based on pass/fail (quiz_passed)
  const quizBarData = expertiseScores.map((s) => ({
    name: s.skill_name,
    "Quiz Score": s.quiz_score,
    "Total Score": s.total_score,
    passed: s.is_verified,
    proficiency: s.final_proficiency,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-blue-600 text-white px-6 py-8 shadow-xl">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="text-indigo-200 hover:text-white text-sm mb-4 flex items-center gap-1 transition"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold mb-1">📊 Analytics Dashboard</h1>
          <p className="text-indigo-200 text-sm">
            Your skill scores, quiz performance, and learning progress
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Latest Stats Cards */}
        {latest && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                label: "Readiness",
                value: `${latest.readinessPercent}%`,
                color: "#4361ee",
                icon: "🚀",
              },
              {
                label: "Assessment Score",
                value: `${latest.assessmentScore}%`,
                color: "#2dc653",
                icon: "✅",
              },
              {
                label: "Avg Gap Score",
                value: latest.avgGapScore,
                color: "#e63946",
                icon: "📉",
              },
              {
                label: "Skills Improved",
                value: latest.skillsImproved,
                color: "#f4a261",
                icon: "📈",
              },
            ].map((s, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 text-center"
              >
                <div className="text-3xl mb-1">{s.icon}</div>
                <div style={{ color: s.color }} className="text-3xl font-bold">
                  {s.value}
                </div>
                <div className="text-gray-500 text-xs mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex gap-2 flex-wrap">
          {[
            { id: "skills", label: "🎯 Skill Scores" },
            { id: "trend", label: "📈 Progress Trend" },
            { id: "radar", label: "🕸️ Skill Radar" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl font-semibold text-sm transition ${
                tab === t.id
                  ? "bg-indigo-600 text-white shadow"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB: Skill Scores ── */}
        {tab === "skills" && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">
                🎯 Quiz & Expertise Scores
              </h2>
              <button
                onClick={loadExpertiseScores}
                className="text-xs text-indigo-600 hover:underline"
              >
                ↻ Refresh
              </button>
            </div>

            {expertiseScores.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-5xl mb-3">📭</div>
                <p className="font-medium">No skill scores yet</p>
                <p className="text-sm mt-1">
                  Take skill quizzes from the Expertise Form
                </p>
                <button
                  onClick={() => navigate("/expertise-form")}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-xl text-sm"
                >
                  🎯 Go to Expertise Form
                </button>
              </div>
            ) : (
              <>
                {/* Bar Chart */}
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={quizBarData}
                    margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(val, name, props) => [`${val}%`, name]}
                      contentStyle={{ borderRadius: 10, fontSize: 12 }}
                    />
                    <Legend />
                    <Bar dataKey="Quiz Score" radius={[4, 4, 0, 0]}>
                      {quizBarData.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={entry.passed ? "#2dc653" : "#e63946"}
                        />
                      ))}
                    </Bar>
                    <Bar
                      dataKey="Total Score"
                      fill="#4361ee"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>

                {/* Score Cards */}
                <div className="mt-5 grid gap-3">
                  {expertiseScores.map((score, i) => (
                    <div
                      key={i}
                      className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                        score.is_verified
                          ? "bg-green-50 border-green-200"
                          : "bg-red-50 border-red-200"
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-800">
                            {score.skill_name}
                          </span>
                          {score.is_verified ? (
                            <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                              ✅ Verified
                            </span>
                          ) : (
                            <span className="text-xs bg-red-400 text-white px-2 py-0.5 rounded-full">
                              ❌ Not Verified
                            </span>
                          )}
                          <span
                            className="text-xs font-bold px-2 py-0.5 rounded-full"
                            style={{
                              background:
                                PROFICIENCY_COLOR[score.final_proficiency] +
                                "22",
                              color: PROFICIENCY_COLOR[score.final_proficiency],
                            }}
                          >
                            {score.final_proficiency}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              width: `${score.total_score}%`,
                              background: score.is_verified
                                ? "#2dc653"
                                : "#e63946",
                            }}
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-800">
                          {score.total_score}
                          <span className="text-sm font-normal text-gray-400">
                            /100
                          </span>
                        </div>
                        <div className="text-xs text-gray-400">
                          Quiz: {score.quiz_score}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── TAB: Progress Trend ── */}
        {tab === "trend" && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              📈 Progress Over Time
            </h2>

            {/* Snapshot controls */}
            <div className="flex gap-3 items-center mb-5 flex-wrap">
              <select
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                {jobRoles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <button
                onClick={handleRecord}
                disabled={recording}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold px-5 py-2 rounded-xl text-sm transition"
              >
                {recording ? "⏳ Saving..." : "📸 Take Snapshot"}
              </button>
              <span className="text-xs text-gray-400">
                Snapshots capture your current readiness, assessment, and gap
                scores.
              </span>
            </div>

            {chartData.length <= 1 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-5xl mb-3">📷</div>
                <p className="font-medium">
                  Not enough snapshots to show a trend
                </p>
                <p className="text-sm mt-1">
                  Take at least 2 snapshots over time
                </p>
              </div>
            ) : (
              <>
                <h3 className="font-semibold text-gray-600 mb-3 text-sm">
                  Readiness & Assessment
                </h3>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: 10, fontSize: 12 }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="Readiness"
                      stroke="#4361ee"
                      fill="#4361ee"
                      fillOpacity={0.15}
                    />
                    <Area
                      type="monotone"
                      dataKey="Assessment"
                      stroke="#2dc653"
                      fill="#2dc653"
                      fillOpacity={0.15}
                    />
                  </AreaChart>
                </ResponsiveContainer>

                <h3 className="font-semibold text-gray-600 mt-6 mb-3 text-sm">
                  Avg Gap Score
                </h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: 10, fontSize: 12 }}
                    />
                    <Bar
                      dataKey="GapScore"
                      fill="#e63946"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </>
            )}
          </div>
        )}

        {/* ── TAB: Radar ── */}
        {tab === "radar" && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-5">
              🕸️ Skill Proficiency Radar
            </h2>
            {radarData.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-5xl mb-3">🕸️</div>
                <p className="font-medium">
                  Take skill quizzes to see your radar
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={360}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12 }} />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#4361ee"
                    fill="#4361ee"
                    fillOpacity={0.3}
                  />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
        )}

        {/* Bottom navigation */}
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => navigate("/recommendations")}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-xl transition text-sm"
          >
            💡 Course Recommendations
          </button>
          <button
            onClick={() => navigate("/expertise-form")}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition text-sm"
          >
            🎯 Take More Quizzes
          </button>
          <button
            onClick={() => navigate("/skillgap")}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition text-sm"
          >
            📉 Skill Gap Analysis
          </button>
        </div>
      </div>
    </div>
  );
}
