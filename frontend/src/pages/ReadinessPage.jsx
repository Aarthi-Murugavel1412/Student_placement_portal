// frontend/src/pages/ReadinessPage.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import {
  RadialBarChart,
  RadialBar,
  Legend,
  ResponsiveContainer,
} from "recharts";

const gradeColor = { A: "#2dc653", B: "#4361ee", C: "#f4a261", D: "#e63946" };
const jobRoles = [
  "Software Engineer",
  "Data Analyst",
  "Full Stack Developer",
  "Cloud Engineer",
];

export default function ReadinessPage() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [loading, setLoading] = useState(false);

  const studentId = JSON.parse(localStorage.getItem("user"))?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios
      .get(`/api/readiness/${studentId}`, { headers })
      .then((res) => {
        setHistory(res.data);
        if (res.data[0]) setResult(res.data[0]);
      })
      .catch(() => {});
  }, [headers, studentId]);

  const handleCompute = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        "/api/readiness/compute",
        { studentId, jobRole },
        { headers },
      );
      setResult(res.data.data);
      const h = await axios.get(`/api/readiness/${studentId}`, { headers });
      setHistory(h.data);
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
    setLoading(false);
  };

  const radialData = result
    ? [
        {
          name: "Skill Gap",
          value: result.components.skillGapScore,
          fill: "#4361ee",
        },
        {
          name: "Assessment",
          value: result.components.assessmentScore,
          fill: "#2dc653",
        },
        {
          name: "Cosine Match",
          value: result.components.cosineSimilarity,
          fill: "#f4a261",
        },
        {
          name: "Trend",
          value: result.components.progressTrend,
          fill: "#e63946",
        },
      ]
    : [];

  return (
    <div
      style={{
        padding: "2rem",
        fontFamily: "Segoe UI, sans-serif",
        maxWidth: 900,
        margin: "0 auto",
      }}
    >
      <h2 style={{ color: "#1a1a2e" }}>🎯 Placement Readiness Score</h2>

      <div
        style={{
          display: "flex",
          gap: "1rem",
          marginBottom: "1.5rem",
          alignItems: "center",
        }}
      >
        <select
          value={jobRole}
          onChange={(e) => setJobRole(e.target.value)}
          style={{
            padding: "6px 12px",
            borderRadius: 6,
            border: "1px solid #ccc",
          }}
        >
          {jobRoles.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button
          onClick={handleCompute}
          disabled={loading}
          style={{
            background: "#4361ee",
            color: "#fff",
            border: "none",
            padding: "8px 22px",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          {loading ? "Computing..." : "Compute Readiness"}
        </button>
      </div>

      {result && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2rem",
          }}
        >
          {/* Score Card */}
          <div
            style={{
              background: "#f4f6fb",
              borderRadius: 16,
              padding: "2rem",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 64,
                fontWeight: 800,
                color: gradeColor[result.grade],
              }}
            >
              {result.grade}
            </div>
            <div style={{ fontSize: 36, fontWeight: 700, color: "#1a1a2e" }}>
              {result.finalScore}%
            </div>
            <div style={{ marginTop: "0.5rem", fontSize: 16 }}>
              {result.placementReady ? (
                <span style={{ color: "#2dc653", fontWeight: 600 }}>
                  ✅ Placement Ready!
                </span>
              ) : (
                <span style={{ color: "#e63946", fontWeight: 600 }}>
                  ⚠️ Needs Improvement
                </span>
              )}
            </div>
            <div style={{ marginTop: "1.5rem", textAlign: "left" }}>
              {[
                {
                  label: "Skill Gap Score",
                  val: result.components.skillGapScore,
                  w: "30%",
                },
                {
                  label: "Assessment Score",
                  val: result.components.assessmentScore,
                  w: "30%",
                },
                {
                  label: "Cosine Match",
                  val: result.components.cosineSimilarity,
                  w: "25%",
                },
                {
                  label: "Progress Trend",
                  val: result.components.progressTrend,
                  w: "15%",
                },
              ].map((c, i) => (
                <div key={i} style={{ marginBottom: "0.6rem" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 13,
                    }}
                  >
                    <span>
                      {c.label} <span style={{ color: "#aaa" }}>({c.w})</span>
                    </span>
                    <span style={{ fontWeight: 600 }}>{c.val}%</span>
                  </div>
                  <div
                    style={{ background: "#ddd", borderRadius: 4, height: 6 }}
                  >
                    <div
                      style={{
                        background: "#4361ee",
                        width: `${c.val}%`,
                        height: 6,
                        borderRadius: 4,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Radial Chart */}
          <div>
            <ResponsiveContainer width="100%" height={300}>
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="20%"
                outerRadius="90%"
                data={radialData}
              >
                <RadialBar
                  dataKey="value"
                  cornerRadius={6}
                  label={{
                    position: "insideStart",
                    fill: "#fff",
                    fontSize: 11,
                  }}
                />
                <Legend iconSize={10} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h3>📁 Score History</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#4361ee", color: "#fff" }}>
                <th style={th}>Date</th>
                <th style={th}>Job Role</th>
                <th style={th}>Score</th>
                <th style={th}>Grade</th>
                <th style={th}>Ready?</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr
                  key={i}
                  style={{ background: i % 2 === 0 ? "#f4f6fb" : "#fff" }}
                >
                  <td style={td}>
                    {new Date(h.computedAt).toLocaleDateString()}
                  </td>
                  <td style={td}>{h.jobRole}</td>
                  <td style={td}>{h.finalScore}%</td>
                  <td
                    style={{
                      ...td,
                      color: gradeColor[h.grade],
                      fontWeight: 700,
                    }}
                  >
                    {h.grade}
                  </td>
                  <td style={td}>{h.placementReady ? "✅" : "❌"}</td>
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

