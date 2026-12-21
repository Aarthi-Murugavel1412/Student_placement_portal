// frontend/src/pages/SkillVectorPage.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const jobRoles = [
  "Software Engineer",
  "Data Analyst",
  "Full Stack Developer",
  "Cloud Engineer",
];

const skillsMap = {
  "Software Engineer": ["DSA", "OOP", "DBMS", "OS", "Networking", "WebDev"],
  "Data Analyst": [
    "Python",
    "SQL",
    "Statistics",
    "ML",
    "Visualization",
    "Excel",
  ],
  "Full Stack Developer": ["React", "NodeJS", "MongoDB", "REST", "CSS", "Git"],
  "Cloud Engineer": [
    "AWS",
    "Linux",
    "Networking",
    "Docker",
    "Python",
    "Security",
  ],
};

export default function SkillVectorPage() {
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [skills, setSkills] = useState({});
  const [history, setHistory] = useState([]);
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(false);

  const studentId = JSON.parse(localStorage.getItem("user"))?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const init = {};
    skillsMap[jobRole].forEach((s) => (init[s] = 0));
    setSkills(init);
  }, [jobRole]);

  useEffect(() => { fetchHistory(); }, [jobRole, fetchHistory]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`/api/skillvector/history/${studentId}`, {
        params: { jobRole },
        headers,
      });
      setHistory(res.data);
      if (res.data.length > 0) setLatest(res.data[res.data.length - 1]);
    } catch {}
  };

  const handleRecord = async () => {
    setLoading(true);
    try {
      await axios.post(
        "/api/skillvector/record",
        { studentId, jobRole, currentSkills: skills },
        { headers },
      );
      await fetchHistory();
    } catch (err) {
      alert(err.response?.data?.message || "Error recording");
    }
    setLoading(false);
  };

  const chartData = history.map((h, i) => ({
    entry: `Entry ${i + 1}`,
    Similarity: parseFloat((h.cosineSimilarity * 100).toFixed(1)),
    date: new Date(h.recordedAt).toLocaleDateString(),
  }));

  const similarityColor = (val) => {
    if (val >= 80) return "#2dc653";
    if (val >= 60) return "#f4a261";
    return "#e63946";
  };

  return (
    <div
      style={{
        padding: "2rem",
        fontFamily: "Segoe UI, sans-serif",
        maxWidth: 900,
        margin: "0 auto",
      }}
    >
      <h2 style={{ color: "#1a1a2e" }}>📐 Cosine Similarity Monitoring</h2>
      <p style={{ color: "#555" }}>
        Track how closely your skill profile matches the target job role over
        time.
      </p>

      <div style={{ marginBottom: "1.5rem" }}>
        <label>
          <strong>Job Role: </strong>
        </label>
        <select
          value={jobRole}
          onChange={(e) => setJobRole(e.target.value)}
          style={{
            padding: "6px 12px",
            borderRadius: 6,
            border: "1px solid #ccc",
            marginLeft: 8,
          }}
        >
          {jobRoles.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* Skill Inputs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        {Object.keys(skills).map((skill) => (
          <div
            key={skill}
            style={{
              background: "#f4f6fb",
              borderRadius: 8,
              padding: "0.8rem",
            }}
          >
            <label style={{ fontWeight: 600 }}>
              {skill}: <span style={{ color: "#4361ee" }}>{skills[skill]}</span>
            </label>
            <input
              type="range"
              min={0}
              max={10}
              value={skills[skill]}
              onChange={(e) =>
                setSkills((prev) => ({
                  ...prev,
                  [skill]: Number(e.target.value),
                }))
              }
              style={{ width: "100%", marginTop: 4 }}
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleRecord}
        disabled={loading}
        style={{
          background: "#4361ee",
          color: "#fff",
          border: "none",
          padding: "10px 28px",
          borderRadius: 8,
          fontSize: 15,
          cursor: "pointer",
        }}
      >
        {loading ? "Recording..." : "Record Skill Snapshot"}
      </button>

      {/* Latest Score */}
      {latest && (
        <div
          style={{
            marginTop: "2rem",
            background: "#f4f6fb",
            borderRadius: 12,
            padding: "1.5rem",
            display: "inline-block",
            minWidth: 280,
          }}
        >
          <h3 style={{ margin: 0 }}>Latest Readiness</h3>
          <p
            style={{
              fontSize: 36,
              fontWeight: 700,
              color: similarityColor(latest.readinessPercent),
              margin: "0.5rem 0",
            }}
          >
            {latest.readinessPercent}%
          </p>
          <p style={{ color: "#555", margin: 0 }}>
            Cosine Similarity: {latest.cosineSimilarity}
          </p>
        </div>
      )}

      {/* Trend Chart */}
      {chartData.length > 1 && (
        <div style={{ marginTop: "2rem" }}>
          <h3>📈 Readiness Trend Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="entry" />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip formatter={(val) => `${val}%`} />
              <Legend />
              <ReferenceLine
                y={80}
                stroke="#2dc653"
                strokeDasharray="4 4"
                label="Target 80%"
              />
              <Line
                type="monotone"
                dataKey="Similarity"
                stroke="#4361ee"
                strokeWidth={2}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* History Table */}
      {history.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h3>📁 Snapshot History</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#4361ee", color: "#fff" }}>
                <th style={th}>#</th>
                <th style={th}>Date</th>
                <th style={th}>Cosine Similarity</th>
                <th style={th}>Readiness</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr
                  key={i}
                  style={{ background: i % 2 === 0 ? "#f4f6fb" : "#fff" }}
                >
                  <td style={td}>{i + 1}</td>
                  <td style={td}>
                    {new Date(h.recordedAt).toLocaleDateString()}
                  </td>
                  <td style={td}>{h.cosineSimilarity}</td>
                  <td
                    style={{
                      ...td,
                      color: similarityColor(h.readinessPercent),
                      fontWeight: 600,
                    }}
                  >
                    {h.readinessPercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const th = { padding: "10px 14px", textAlign: "left" };
const td = { padding: "8px 14px", textAlign: "left" };

