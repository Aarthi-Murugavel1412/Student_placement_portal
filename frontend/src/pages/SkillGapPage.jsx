// frontend/src/pages/SkillGapPage.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const jobRoles = [
  "Software Engineer",
  "Data Analyst",
  "Full Stack Developer",
  "Cloud Engineer",
];

const defaultSkills = {
  "Software Engineer": {
    DSA: 0,
    OOP: 0,
    DBMS: 0,
    OS: 0,
    Networking: 0,
    WebDev: 0,
  },
  "Data Analyst": {
    Python: 0,
    SQL: 0,
    Statistics: 0,
    ML: 0,
    Visualization: 0,
    Excel: 0,
  },
  "Full Stack Developer": {
    React: 0,
    NodeJS: 0,
    MongoDB: 0,
    REST: 0,
    CSS: 0,
    Git: 0,
  },
  "Cloud Engineer": {
    AWS: 0,
    Linux: 0,
    Networking: 0,
    Docker: 0,
    Python: 0,
    Security: 0,
  },
};

export default function SkillGapPage() {
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [skills, setSkills] = useState({
    ...defaultSkills["Software Engineer"],
  });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const studentId = user?.id || user?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    setSkills({ ...defaultSkills[jobRole] });
    setResult(null);
  }, [jobRole]);

  useEffect(() => {
    if (studentId) {
      axios
        .get(`/api/skillgap/${studentId}`, { headers })
        .then((res) => setHistory(res.data))
        .catch(() => {});
    }
  }, [headers, studentId]);

  const handleSkillChange = (skill, value) => {
    setSkills((prev) => ({ ...prev, [skill]: Number(value) }));
  };

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        "/api/skillgap/analyze",
        {
          studentId,
          jobRole,
          currentSkills: skills,
        },
        { headers },
      );
      setResult(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || "Error analyzing gap");
    }
    setLoading(false);
  };

  const chartData = result?.skills.map((s) => ({
    skill: s.skillName,
    Required: s.required,
    Current: s.current,
  }));

  return (
    <div
      style={{
        padding: "2rem",
        fontFamily: "Segoe UI, sans-serif",
        maxWidth: 900,
        margin: "0 auto",
      }}
    >
      <h2 style={{ color: "#1a1a2e" }}>🎯 Skill Gap Identification</h2>
      <p style={{ color: "#555" }}>
        Select your target job role and rate your current skill levels (0–10).
      </p>

      {/* Job Role Selector */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label>
          <strong>Target Job Role: </strong>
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

      {/* Skill Sliders */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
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
              padding: "0.8rem 1rem",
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
              onChange={(e) => handleSkillChange(skill, e.target.value)}
              style={{ width: "100%", marginTop: 6 }}
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleAnalyze}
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
        {loading ? "Analyzing..." : "Analyze Gap"}
      </button>

      {/* Result */}
      {result && (
        <div style={{ marginTop: "2rem" }}>
          <h3>
            📊 Gap Analysis Result —{" "}
            <span style={{ color: "#4361ee" }}>{result.jobRole}</span>
          </h3>
          <p>
            Overall Gap Score:{" "}
            <strong
              style={{
                color: result.overallGapScore > 4 ? "#e63946" : "#2dc653",
              }}
            >
              {result.overallGapScore} / 10
            </strong>
          </p>

          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={chartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="skill" />
              <PolarRadiusAxis domain={[0, 10]} />
              <Radar
                name="Required"
                dataKey="Required"
                stroke="#e63946"
                fill="#e63946"
                fillOpacity={0.3}
              />
              <Radar
                name="Current"
                dataKey="Current"
                stroke="#4361ee"
                fill="#4361ee"
                fillOpacity={0.4}
              />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>

          {/* Skill Table */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "1rem",
            }}
          >
            <thead>
              <tr style={{ background: "#4361ee", color: "#fff" }}>
                <th style={th}>Skill</th>
                <th style={th}>Required</th>
                <th style={th}>Current</th>
                <th style={th}>Gap</th>
              </tr>
            </thead>
            <tbody>
              {result.skills.map((s, i) => (
                <tr
                  key={i}
                  style={{ background: i % 2 === 0 ? "#f4f6fb" : "#fff" }}
                >
                  <td style={td}>{s.skillName}</td>
                  <td style={td}>{s.required}</td>
                  <td style={td}>{s.current}</td>
                  <td
                    style={{
                      ...td,
                      color: s.gap > 0 ? "#e63946" : "#2dc653",
                      fontWeight: 600,
                    }}
                  >
                    {s.gap > 0 ? `-${s.gap}` : "✓"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h3>📁 Previous Analyses</h3>
          {history.slice(0, 3).map((h, i) => (
            <div
              key={i}
              style={{
                background: "#f4f6fb",
                borderRadius: 8,
                padding: "0.8rem 1rem",
                marginBottom: 8,
              }}
            >
              <strong>{h.jobRole}</strong> — Gap Score: {h.overallGapScore}{" "}
              &nbsp;
              <span style={{ color: "#999", fontSize: 13 }}>
                {new Date(h.analyzedAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const th = { padding: "10px 14px", textAlign: "left" };
const td = { padding: "8px 14px", textAlign: "left" };

