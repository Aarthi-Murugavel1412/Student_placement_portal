// frontend/src/pages/SemesterDashboard.jsx
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  AreaChart, Area,
  BarChart, Bar,
  RadarChart, Radar,
  LineChart, Line,
  PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
  Cell, ReferenceLine,
} from "recharts";

// ── Design tokens ─────────────────────────────────────────────────────────────
const PALETTE = {
  primary:   "#6366f1",
  secondary: "#06b6d4",
  success:   "#10b981",
  warning:   "#f59e0b",
  danger:    "#ef4444",
  purple:    "#8b5cf6",
  pink:      "#ec4899",
  dark:      "#0f172a",
  card:      "rgba(255,255,255,0.07)",
};

const PROFICIENCY_META = {
  Beginner:     { color: "#10b981", bg: "#d1fae5" },
  Intermediate: { color: "#f59e0b", bg: "#fef3c7" },
  Advanced:     { color: "#f97316", bg: "#ffedd5" },
  Expert:       { color: "#ef4444", bg: "#fee2e2" },
};

const SEMESTER_COLORS = [
  "#6366f1","#06b6d4","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899","#0ea5e9"
];

const API = "http://localhost:5000/api";
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const JOB_ROLES = [
  "Software Engineer",
  "Data Analyst",
  "Full Stack Developer",
  "Cloud Engineer",
];
const CURRENT_AY = (() => {
  const y = new Date().getFullYear();
  const m = new Date().getMonth() + 1;
  return m >= 6 ? `${y}-${(y + 1).toString().slice(2)}` : `${y - 1}-${y.toString().slice(2)}`;
})();

// ── Sub-components ────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color, glow }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.06)",
        border: `1px solid ${color}44`,
        borderRadius: 18,
        padding: "20px 22px",
        boxShadow: glow ? `0 0 24px ${color}55` : "none",
        transition: "transform .2s, box-shadow .2s",
        cursor: "default",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = `0 8px 32px ${color}44`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = glow ? `0 0 24px ${color}55` : "none";
      }}
    >
      <div style={{ position: "absolute", top: -18, right: -18, fontSize: 72, opacity: 0.08 }}>{icon}</div>
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div style={{ color, fontSize: 30, fontWeight: 800, lineHeight: 1.1, marginTop: 6 }}>{value}</div>
      <div style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600, marginTop: 4 }}>{label}</div>
      {sub && <div style={{ color: "#64748b", fontSize: 11, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function AlertBanner({ message }) {
  return (
    <div style={{
      background: "linear-gradient(90deg, #ef444422, #7c3aed22)",
      border: "1px solid #ef444488",
      borderRadius: 14,
      padding: "14px 20px",
      color: "#fca5a5",
      fontSize: 14,
      fontWeight: 600,
      display: "flex",
      gap: 10,
      alignItems: "flex-start",
    }}>
      <span style={{ fontSize: 20 }}>⚠️</span>
      <span>{message}</span>
    </div>
  );
}

function GapBar({ skillName, gap, required, current, proficiency }) {

  const meta = PROFICIENCY_META[proficiency] || PROFICIENCY_META.Beginner;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, alignItems: "center" }}>
        <span style={{ color: "#cbd5e1", fontSize: 13, fontWeight: 600 }}>{skillName}</span>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{
            background: meta.color + "22", color: meta.color,
            borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700
          }}>{proficiency}</span>
          <span style={{ color: "#64748b", fontSize: 12 }}>
            {current.toFixed(1)}/{required} (gap: {gap.toFixed(1)})
          </span>
        </div>
      </div>
      <div style={{ height: 9, background: "#1e293b", borderRadius: 8, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(current / required) * 100}%`, background: meta.color, borderRadius: 8, transition: "width 1s ease" }} />
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function SemesterDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("record");
  const [semester, setSemester] = useState(1);
  const [academicYear, setAcademicYear] = useState(CURRENT_AY);
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [recording, setRecording] = useState(false);
  const [recordMsg, setRecordMsg] = useState(null);
  const [history, setHistory] = useState([]);
  const [growth, setGrowth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedSem, setSelectedSem] = useState(null);
  const [growthSkillFilter, setGrowthSkillFilter] = useState("all");

  const user   = JSON.parse(localStorage.getItem("user") || "{}");
  const studentId = user._id;
  const token  = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const loadHistory = useCallback(async () => {
    if (!studentId) return;
    setLoading(true);
    try {
      const r = await axios.get(`${API}/semester/${studentId}`, { headers });
      setHistory(r.data || []);
      if (r.data?.length > 0) setSelectedSem(r.data[r.data.length - 1]);
    } catch { setHistory([]); }
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  const loadGrowth = useCallback(async () => {
    if (!studentId) return;
    try {
      const r = await axios.get(`${API}/semester/${studentId}/growth`, { headers });
      setGrowth(r.data);
    } catch { setGrowth(null); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  useEffect(() => {
    loadHistory();
    loadGrowth();
  }, [loadHistory, loadGrowth]);

  const handleRecord = async () => {
    setRecording(true);
    setRecordMsg(null);
    try {
      const res = await axios.post(
        `${API}/semester/record`,
        { studentId, semester, academicYear, targetJobRole: jobRole },
        { headers }
      );
      setRecordMsg({ type: "success", text: res.data.message });
      await loadHistory();
      await loadGrowth();
    } catch (err) {
      setRecordMsg({ type: "error", text: err.response?.data?.message || "Failed to record semester" });
    } finally {
      setRecording(false);
    }
  };

  // Chart data: overall progress per semester
  const progressChartData = history.map((r) => ({
    label: `S${r.semester}'${r.academicYear.slice(-2)}`,
    "Avg Score": r.avgTotalScore,
    "Readiness %": r.overallReadiness,
    "Avg Gap": r.avgGap,
    growthRate: r.growthRate,
  }));

  // Radar data from latest semester
  const radarData = selectedSem
    ? selectedSem.skills.map((s) => ({
        skill: s.skillName.length > 8 ? s.skillName.slice(0, 8) : s.skillName,
        Current: parseFloat((s.currentLevel * 10).toFixed(1)),
        Required: s.requiredLevel * 10,
      }))
    : [];

  // Growth rate bar chart
  const growthBarData = history.slice(1).map((r) => ({
    label: `S${r.semester}'${r.academicYear.slice(-2)}`,
    "Growth %": r.growthRate,
    "Gap Δ": r.gapReduction,
  }));

  // Skill trend lines
  const allSkills = growth?.skillTrends || [];
  const filteredSkills =
    growthSkillFilter === "all" ? allSkills.slice(0, 6) : allSkills.filter((s) => s.skillName === growthSkillFilter);

  // Build line chart series: each skill as a separate line
  const skillLineData = history.map((r, ri) => {
    const pt = { label: `S${r.semester}'${r.academicYear.slice(-2)}` };
    filteredSkills.forEach((sk) => {
      const s = r.skills.find((x) => x.skillName === sk.skillName);
      pt[sk.skillName] = s ? s.totalScore : null;
    });
    return pt;
  });

  const TABS = [
    { id: "record",  label: "📝 Record Semester" },
    { id: "history", label: "📖 Semester History" },
    { id: "growth",  label: "📈 Growth Analysis" },
    { id: "gaps",    label: "🎯 Gap Analytics" },
    { id: "skills",  label: "🕸️ Skill Trends" },
  ];

  // ── Styles ──────────────────────────────────────────────────────────────────
  const S = {
    page: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0c1a2e 100%)",
      color: "#e2e8f0",
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
    },
    header: {
      background: "linear-gradient(90deg, #4338ca 0%, #0891b2 100%)",
      padding: "28px 32px",
      boxShadow: "0 4px 32px #6366f144",
    },
    headerInner: { maxWidth: 1100, margin: "0 auto" },
    back: {
      background: "none", border: "none", color: "#a5b4fc", fontSize: 14,
      cursor: "pointer", marginBottom: 16, display: "flex", alignItems: "center", gap: 6,
    },
    title: { fontSize: 28, fontWeight: 800, marginBottom: 4 },
    subtitle: { color: "#a5b4fc", fontSize: 14 },
    body: { maxWidth: 1100, margin: "0 auto", padding: "28px 20px" },
    tabBar: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 },
    tabBtn: (active) => ({
      padding: "10px 20px", borderRadius: 12, fontWeight: 700, fontSize: 13, cursor: "pointer",
      border: active ? "none" : "1px solid #334155",
      background: active ? "linear-gradient(90deg,#6366f1,#06b6d4)" : "rgba(255,255,255,0.04)",
      color: active ? "#fff" : "#94a3b8",
      boxShadow: active ? "0 4px 14px #6366f155" : "none",
      transition: "all .2s",
    }),
    card: {
      background: "rgba(255,255,255,0.05)",
      border: "1px solid #1e293b",
      borderRadius: 20,
      padding: "24px 28px",
      backdropFilter: "blur(8px)",
    },
    label: { color: "#94a3b8", fontSize: 13, fontWeight: 600, marginBottom: 8, display: "block" },
    select: {
      background: "#1e293b", border: "1px solid #334155", color: "#e2e8f0",
      borderRadius: 12, padding: "10px 16px", fontSize: 14, width: "100%",
      outline: "none", cursor: "pointer",
    },
    btn: (bg) => ({
      background: bg, border: "none", borderRadius: 14, padding: "13px 28px",
      color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
      boxShadow: `0 4px 18px ${bg}66`, transition: "transform .15s, box-shadow .15s",
    }),
    row: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 },
    semCard: (active) => ({
      background: active ? "linear-gradient(135deg,#6366f122,#06b6d422)" : "rgba(255,255,255,0.04)",
      border: `1px solid ${active ? "#6366f1" : "#1e293b"}`,
      borderRadius: 16, padding: "18px 20px", cursor: "pointer",
      transition: "all .2s",
      boxShadow: active ? "0 0 20px #6366f133" : "none",
    }),
    sectionTitle: { fontSize: 17, fontWeight: 700, marginBottom: 14, color: "#e2e8f0" },
    tooltipStyle: { background: "#1e293b", border: "1px solid #334155", borderRadius: 10, fontSize: 12 },
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerInner}>
          <button style={S.back} onClick={() => navigate(-1)}>← Back</button>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h1 style={S.title}>🎓 Semester Skill Tracker</h1>
              <p style={S.subtitle}>Track, analyze, and visualize your skill growth semester by semester</p>
            </div>
            {growth?.summary && (
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {[
                  { label: "Readiness", value: `${growth.summary.currentReadiness}%`, color: "#10b981" },
                  { label: "Total Growth", value: `${growth.summary.totalGrowthPercent > 0 ? "+" : ""}${growth.summary.totalGrowthPercent}%`, color: "#6366f1" },
                  { label: "Active Alerts", value: growth.summary.activeAlerts, color: "#ef4444" },
                ].map((m) => (
                  <div key={m.label} style={{ background: "rgba(0,0,0,0.3)", borderRadius: 12, padding: "10px 18px", textAlign: "center" }}>
                    <div style={{ color: m.color, fontWeight: 800, fontSize: 22 }}>{m.value}</div>
                    <div style={{ color: "#94a3b8", fontSize: 11 }}>{m.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={S.body}>
        {/* Tab Bar */}
        <div style={S.tabBar}>
          {TABS.map((t) => (
            <button key={t.id} style={S.tabBtn(tab === t.id)} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB: RECORD SEMESTER ─────────────────────────────────────────── */}
        {tab === "record" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            {/* Input Form */}
            <div style={S.card}>
              <h2 style={S.sectionTitle}>📝 Record New Semester Snapshot</h2>
              <p style={{ color: "#64748b", fontSize: 13, marginBottom: 20 }}>
                This will pull your current expertise scores, compute gaps, and store a semester-wise snapshot.
              </p>

              <div style={{ display: "grid", gap: 18 }}>
                <div>
                  <label style={S.label}>Semester</label>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {SEMESTERS.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSemester(s)}
                        style={{
                          width: 44, height: 44, borderRadius: 12, fontWeight: 700, fontSize: 15,
                          border: semester === s ? "none" : "1px solid #334155",
                          background: semester === s ? "#6366f1" : "rgba(255,255,255,0.04)",
                          color: semester === s ? "#fff" : "#94a3b8",
                          cursor: "pointer", transition: "all .15s",
                        }}
                      >{s}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={S.label}>Academic Year (e.g. 2024-25)</label>
                  <input
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    style={{ ...S.select }}
                    placeholder="2024-25"
                  />
                </div>

                <div>
                  <label style={S.label}>Target Job Role</label>
                  <select value={jobRole} onChange={(e) => setJobRole(e.target.value)} style={S.select}>
                    {JOB_ROLES.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>

                <button
                  onClick={handleRecord}
                  disabled={recording}
                  style={{ ...S.btn("linear-gradient(90deg,#6366f1,#06b6d4)"), opacity: recording ? 0.7 : 1 }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  {recording ? "⏳ Recording..." : "📸 Save Semester Snapshot"}
                </button>

                {recordMsg && (
                  <div style={{
                    background: recordMsg.type === "success" ? "#10b98122" : "#ef444422",
                    border: `1px solid ${recordMsg.type === "success" ? "#10b981" : "#ef4444"}`,
                    borderRadius: 12, padding: "12px 16px",
                    color: recordMsg.type === "success" ? "#6ee7b7" : "#fca5a5",
                    fontSize: 14,
                  }}>
                    {recordMsg.text}
                  </div>
                )}
              </div>
            </div>

            {/* Summary Cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {growth?.summary ? (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <StatCard icon="🎯" label="Current Readiness" value={`${growth.summary.currentReadiness}%`} color="#10b981" />
                    <StatCard icon="📊" label="Avg Score (Latest)" value={`${growth.summary.currentAvgScore}`} color="#6366f1" />
                    <StatCard icon="📉" label="Gap Reduced (Total)" value={`${growth.summary.totalGapReduction}`} color="#f59e0b" />
                    <StatCard icon="🚀" label="Total Growth" value={`${growth.summary.totalGrowthPercent > 0 ? "+" : ""}${growth.summary.totalGrowthPercent}%`} color="#06b6d4" />
                  </div>
                  {growth.summary.mostImprovedSkill && (
                    <div style={{ ...S.card, background: "linear-gradient(135deg,#10b98115,#6366f115)", border: "1px solid #10b98144" }}>
                      <div style={{ fontSize: 13, color: "#6ee7b7", fontWeight: 700 }}>🏆 Most Improved Skill</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "#10b981", marginTop: 4 }}>{growth.summary.mostImprovedSkill}</div>
                      <div style={{ color: "#64748b", fontSize: 13 }}>+{growth.summary.mostImprovedBy} points across semesters</div>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ ...S.card, textAlign: "center", padding: 40 }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
                  <div style={{ color: "#94a3b8", fontSize: 15, fontWeight: 600 }}>No semester records yet</div>
                  <div style={{ color: "#475569", fontSize: 13, marginTop: 6 }}>Complete skill quizzes, then record your first semester snapshot</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB: SEMESTER HISTORY ────────────────────────────────────────── */}
        {tab === "history" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 24, alignItems: "start" }}>
            {/* Semester list */}
            <div style={S.card}>
              <h2 style={S.sectionTitle}>📖 Semester Records</h2>
              {loading ? (
                <div style={{ color: "#64748b", textAlign: "center", padding: 32 }}>Loading...</div>
              ) : history.length === 0 ? (
                <div style={{ color: "#64748b", textAlign: "center", padding: 32 }}>No records yet</div>
              ) : (
                history.map((r) => (
                  <div
                    key={r._id}
                    onClick={() => setSelectedSem(r)}
                    style={S.semCard(selectedSem?._id === r._id)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 16, color: "#e2e8f0" }}>
                          Semester {r.semester}
                        </div>
                        <div style={{ color: "#64748b", fontSize: 12 }}>{r.academicYear} · {r.targetJobRole}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ color: PALETTE.success, fontWeight: 800, fontSize: 18 }}>
                          {r.overallReadiness}%
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Readiness</div>
                      </div>
                    </div>
                    {r.gapAlertTriggered && (
                      <div style={{ marginTop: 8, fontSize: 11, color: "#fca5a5", fontWeight: 600 }}>⚠️ Alert triggered</div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Selected semester detail */}
            {selectedSem ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {/* Header */}
                <div style={{ ...S.card, background: "linear-gradient(135deg,#6366f120,#06b6d420)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div>
                      <h2 style={{ fontSize: 22, fontWeight: 800 }}>Semester {selectedSem.semester}</h2>
                      <div style={{ color: "#94a3b8", fontSize: 13 }}>{selectedSem.academicYear} · {selectedSem.targetJobRole}</div>
                    </div>
                    {selectedSem.gapAlertTriggered && <span style={{ fontSize: 20 }}>⚠️</span>}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                    {[
                      { label: "Avg Score", value: selectedSem.avgTotalScore, color: PALETTE.primary },
                      { label: "Readiness", value: `${selectedSem.overallReadiness}%`, color: PALETTE.success },
                      { label: "Avg Gap", value: selectedSem.avgGap, color: PALETTE.danger },
                      { label: "Growth Rate", value: `${selectedSem.growthRate > 0 ? "+" : ""}${selectedSem.growthRate}%`, color: PALETTE.secondary },
                    ].map((m) => (
                      <div key={m.label} style={{ textAlign: "center" }}>
                        <div style={{ color: m.color, fontWeight: 800, fontSize: 22 }}>{m.value}</div>
                        <div style={{ color: "#64748b", fontSize: 11 }}>{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedSem.gapAlertTriggered && <AlertBanner message={selectedSem.alertMessage} />}

                {/* Radar Chart */}
                <div style={S.card}>
                  <h3 style={S.sectionTitle}>🕸️ Skill Proficiency Radar</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#1e293b" />
                      <PolarAngleAxis dataKey="skill" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                      <Radar name="Required" dataKey="Required" stroke="#ef444477" fill="#ef444411" strokeDasharray="5 5" />
                      <Radar name="Current" dataKey="Current" stroke="#6366f1" fill="#6366f122" />
                      <Tooltip contentStyle={S.tooltipStyle} />
                      <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Skill gap bars */}
                <div style={S.card}>
                  <h3 style={S.sectionTitle}>📉 Skill Gaps This Semester</h3>
                  {selectedSem.skills.map((s) => (
                    <GapBar key={s.skillName} {...s} />
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ ...S.card, textAlign: "center", padding: 60 }}>
                <div style={{ fontSize: 48 }}>👈</div>
                <div style={{ color: "#64748b", marginTop: 12 }}>Select a semester to view details</div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: GROWTH ANALYSIS ─────────────────────────────────────────── */}
        {tab === "growth" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Progress over semesters */}
            <div style={S.card}>
              <h2 style={S.sectionTitle}>📈 Readiness & Score Progression</h2>
              {progressChartData.length < 2 ? (
                <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>📷</div>
                  <div>Record at least 2 semesters to see the trend</div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={progressChartData}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="readGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 12 }} />
                    <Tooltip contentStyle={S.tooltipStyle} />
                    <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                    <Area type="monotone" dataKey="Avg Score" stroke="#6366f1" fill="url(#scoreGrad)" strokeWidth={2.5} dot={{ r: 5, fill: "#6366f1" }} />
                    <Area type="monotone" dataKey="Readiness %" stroke="#10b981" fill="url(#readGrad)" strokeWidth={2.5} dot={{ r: 5, fill: "#10b981" }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              {/* Growth Rate Bars */}
              <div style={S.card}>
                <h3 style={S.sectionTitle}>🚀 Semester-over-Semester Growth Rate</h3>
                {growthBarData.length === 0 ? (
                  <div style={{ textAlign: "center", padding: 30, color: "#64748b" }}>Need 2+ semesters</div>
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={growthBarData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 12 }} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
                      <Tooltip contentStyle={S.tooltipStyle} />
                      <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                      <ReferenceLine y={0} stroke="#334155" />
                      <Bar dataKey="Growth %" radius={[6, 6, 0, 0]}>
                        {growthBarData.map((d, i) => (
                          <Cell key={i} fill={d["Growth %"] >= 0 ? "#6366f1" : "#ef4444"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Avg Gap trend */}
              <div style={S.card}>
                <h3 style={S.sectionTitle}>📉 Average Gap Trend</h3>
                {progressChartData.length < 2 ? (
                  <div style={{ textAlign: "center", padding: 30, color: "#64748b" }}>Need 2+ semesters</div>
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={progressChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 12 }} />
                      <YAxis domain={[0, 10]} tick={{ fill: "#64748b", fontSize: 12 }} />
                      <Tooltip contentStyle={S.tooltipStyle} />
                      <ReferenceLine y={4} stroke="#ef444488" strokeDasharray="5 5" label={{ value: "Alert threshold", fill: "#ef4444", fontSize: 11 }} />
                      <Line type="monotone" dataKey="Avg Gap" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 5, fill: "#ef4444" }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Growth Pattern Table */}
            {growth?.patterns?.length > 0 && (
              <div style={S.card}>
                <h3 style={S.sectionTitle}>🔍 Pattern Analysis per Semester</h3>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 8px" }}>
                    <thead>
                      <tr>
                        {["Semester", "Avg Score", "Readiness %", "Avg Gap", "Growth Rate", "Gap ↓", "Skills ↑", "Pattern", "Alert"].map((h) => (
                          <th key={h} style={{ color: "#64748b", fontSize: 12, fontWeight: 600, textAlign: "left", padding: "8px 14px" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {growth.patterns.map((p, i) => (
                        <tr key={i}>
                          {[
                            `Sem ${p.semester} (${p.academicYear})`,
                            p.avgTotalScore,
                            `${p.overallReadiness}%`,
                            p.avgGap,
                            `${p.growthRate > 0 ? "+" : ""}${p.growthRate}%`,
                            `${p.gapReduction > 0 ? "-" : "+"}${Math.abs(p.gapReduction)}`,
                            p.skillsImproved,
                          ].map((val, vi) => (
                            <td key={vi} style={{ color: "#cbd5e1", fontSize: 13, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: vi === 0 ? "10px 0 0 10px" : "0" }}>
                              {val}
                            </td>
                          ))}
                          <td style={{ color: "#cbd5e1", fontSize: 13, padding: "10px 14px", background: "rgba(255,255,255,0.03)" }}>{p.trend}</td>
                          <td style={{ padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: "0 10px 10px 0" }}>
                            {p.alerts ? <span style={{ color: "#fca5a5", fontSize: 11 }}>⚠️</span> : <span style={{ color: "#6ee7b7", fontSize: 11 }}>✅</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: GAP ANALYTICS ───────────────────────────────────────────── */}
        {tab === "gaps" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Alerts */}
            {history.filter((r) => r.gapAlertTriggered).length > 0 && (
              <div style={S.card}>
                <h2 style={{ ...S.sectionTitle, color: "#fca5a5" }}>🚨 Active Gap Alerts</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {history.filter((r) => r.gapAlertTriggered).map((r) => (
                    <AlertBanner key={r._id} message={`Semester ${r.semester} (${r.academicYear}): ${r.alertMessage}`} />
                  ))}
                </div>
              </div>
            )}

            {/* Gap evolution per semester */}
            {history.length > 0 ? (
              <>
                <div style={S.card}>
                  <h2 style={S.sectionTitle}>📊 Skill Gap Breakdown — Latest Semester</h2>
                  {selectedSem ? (
                    <>
                      <div style={{ marginBottom: 14, color: "#64748b", fontSize: 13 }}>
                        Semester {selectedSem.semester} · {selectedSem.academicYear} · Role: {selectedSem.targetJobRole}
                      </div>
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={selectedSem.skills.map((s) => ({
                          name: s.skillName,
                          Current: parseFloat(s.currentLevel.toFixed(1)),
                          Required: s.requiredLevel,
                          Gap: parseFloat(s.gap.toFixed(1)),
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                          <YAxis domain={[0, 10]} tick={{ fill: "#64748b", fontSize: 12 }} />
                          <Tooltip contentStyle={S.tooltipStyle} />
                          <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                          <Bar dataKey="Required" fill="#334155" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Current" fill="#6366f1" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Gap" radius={[4, 4, 0, 0]}>
                            {selectedSem.skills.map((s, i) => (
                              <Cell key={i} fill={s.gap > 4 ? "#ef4444" : s.gap > 2 ? "#f59e0b" : "#10b981"} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </>
                  ) : (
                    <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Select a semester in History tab first</div>
                  )}
                </div>

                {/* Gap heat map across semesters */}
                <div style={S.card}>
                  <h2 style={S.sectionTitle}>🔥 Skill Gap Heatmap (All Semesters)</h2>
                  <div style={{ overflowX: "auto" }}>
                    {(() => {
                      const skillNames = selectedSem ? selectedSem.skills.map((s) => s.skillName) : [];
                      return (
                        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 4 }}>
                          <thead>
                            <tr>
                              <th style={{ color: "#64748b", fontSize: 12, padding: "6px 12px", textAlign: "left" }}>Skill</th>
                              {history.map((r) => (
                                <th key={r._id} style={{ color: "#64748b", fontSize: 12, padding: "6px 12px", textAlign: "center" }}>
                                  S{r.semester}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {skillNames.map((sk) => (
                              <tr key={sk}>
                                <td style={{ color: "#cbd5e1", fontSize: 13, padding: "6px 12px", fontWeight: 600 }}>{sk}</td>
                                {history.map((r) => {
                                  const s = r.skills.find((x) => x.skillName === sk);
                                  const gap = s ? s.gap : null;
                                  const bg = gap === null ? "#1e293b"
                                    : gap > 4 ? "#ef444433"
                                    : gap > 2 ? "#f59e0b33"
                                    : "#10b98133";
                                  const text = gap === null ? "#475569"
                                    : gap > 4 ? "#fca5a5"
                                    : gap > 2 ? "#fcd34d"
                                    : "#6ee7b7";
                                  return (
                                    <td key={r._id} style={{ background: bg, borderRadius: 8, textAlign: "center", padding: "8px", color: text, fontSize: 13, fontWeight: 700 }}>
                                      {gap !== null ? gap.toFixed(1) : "-"}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      );
                    })()}
                  </div>
                  <div style={{ display: "flex", gap: 16, marginTop: 14, alignItems: "center", fontSize: 12, color: "#64748b" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: "#ef444433" }} /> Gap &gt; 4 (Critical)</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: "#f59e0b33" }} /> Gap 2–4 (Moderate)</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: "#10b98133" }} /> Gap &lt; 2 (Good)</div>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ ...S.card, textAlign: "center", padding: 60 }}>
                <div style={{ fontSize: 56, marginBottom: 14 }}>🎯</div>
                <div style={{ color: "#94a3b8", fontSize: 16, fontWeight: 600 }}>No semester data yet</div>
                <div style={{ color: "#475569", fontSize: 13, marginTop: 8 }}>Record your first semester to trigger gap analytics</div>
                <button onClick={() => setTab("record")} style={{ ...S.btn("#6366f1"), marginTop: 18 }}>
                  📝 Record Semester
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: SKILL TRENDS ────────────────────────────────────────────── */}
        {tab === "skills" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={S.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
                <h2 style={S.sectionTitle}>🕸️ Skill Score Over Semesters</h2>
                <select
                  value={growthSkillFilter}
                  onChange={(e) => setGrowthSkillFilter(e.target.value)}
                  style={{ ...S.select, width: "auto" }}
                >
                  <option value="all">All Skills (top 6)</option>
                  {(growth?.skillTrends || []).map((s) => (
                    <option key={s.skillName} value={s.skillName}>{s.skillName}</option>
                  ))}
                </select>
              </div>

              {skillLineData.length < 2 ? (
                <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>📈</div>
                  <div>Record at least 2 semesters for trend charts</div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={skillLineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 12 }} />
                    <Tooltip contentStyle={S.tooltipStyle} />
                    <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                    {filteredSkills.map((sk, i) => (
                      <Line
                        key={sk.skillName}
                        type="monotone"
                        dataKey={sk.skillName}
                        stroke={SEMESTER_COLORS[i % SEMESTER_COLORS.length]}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        connectNulls
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Most improved skills */}
            {growth?.skillTrends?.length > 0 && (
              <div style={S.card}>
                <h2 style={S.sectionTitle}>🏆 Most Improved Skills</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
                  {growth.skillTrends
                    .sort((a, b) => b.improvement - a.improvement)
                    .slice(0, 8)
                    .map((sk, i) => (
                      <div key={sk.skillName} style={{
                        background: i < 3 ? "linear-gradient(135deg,#10b98115,#6366f115)" : "rgba(255,255,255,0.03)",
                        border: `1px solid ${i < 3 ? "#10b98144" : "#1e293b"}`,
                        borderRadius: 14, padding: "16px 18px",
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 14 }}>{sk.skillName}</span>
                          {i < 3 && <span style={{ fontSize: 16 }}>{["🥇","🥈","🥉"][i]}</span>}
                        </div>
                        <div style={{
                          color: sk.improvement > 0 ? "#10b981" : sk.improvement < 0 ? "#ef4444" : "#64748b",
                          fontWeight: 800, fontSize: 22, marginTop: 6,
                        }}>
                          {sk.improvement > 0 ? "+" : ""}{sk.improvement} pts
                        </div>
                        <div style={{ color: "#475569", fontSize: 11, marginTop: 2 }}>since first semester</div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom nav */}
        <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
          {[
            { label: "📊 Analytics Dashboard", path: "/progress", bg: "#6366f1" },
            { label: "🎯 Expertise Form",       path: "/expertise-form", bg: "#06b6d4" },
            { label: "📉 Skill Gap Analysis",   path: "/skillgap", bg: "#f59e0b" },
            { label: "💡 Recommendations",      path: "/recommendations", bg: "#10b981" },
          ].map((nav) => (
            <button
              key={nav.path}
              onClick={() => navigate(nav.path)}
              style={{ ...S.btn(nav.bg), flex: 1, minWidth: 160 }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
