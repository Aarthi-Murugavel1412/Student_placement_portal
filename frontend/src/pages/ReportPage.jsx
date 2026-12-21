// frontend/src/pages/ReportPage.jsx
import { useState } from "react";
import axios from "axios";

const jobRoles = [
  "Software Engineer",
  "Data Analyst",
  "Full Stack Developer",
  "Cloud Engineer",
];
const gradeColor = { A: "#2dc653", B: "#4361ee", C: "#f4a261", D: "#e63946" };

export default function ReportPage() {
  const [report, setReport] = useState(null);
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [loading, setLoading] = useState(false);

  const studentId = JSON.parse(localStorage.getItem("user"))?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/report/generate", {
        params: { studentId, jobRole },
        headers,
      });
      setReport(res.data);
    } catch {
      alert("Error generating report");
    }
    setLoading(false);
  };

  const handlePrint = () => window.print();

  return (
    <div
      style={{
        padding: "2rem",
        fontFamily: "Segoe UI, sans-serif",
        maxWidth: 900,
        margin: "0 auto",
      }}
    >
      <h2 style={{ color: "#1a1a2e" }}>📄 Gap Analysis Report</h2>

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
          onClick={handleGenerate}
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
          {loading ? "Generating..." : "Generate Report"}
        </button>
        {report && (
          <button
            onClick={handlePrint}
            style={{
              background: "#2dc653",
              color: "#fff",
              border: "none",
              padding: "8px 22px",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            🖨️ Print / Save PDF
          </button>
        )}
      </div>

      {report && (
        <div id="report-content">
          {/* Header */}
          <div
            style={{
              background: "#1a1a2e",
              color: "#fff",
              borderRadius: 12,
              padding: "1.5rem 2rem",
              marginBottom: "1.5rem",
            }}
          >
            <h3 style={{ margin: 0 }}>SPMPEGA — Skill Gap Analysis Report</h3>
            <p style={{ margin: "0.3rem 0 0", opacity: 0.7, fontSize: 13 }}>
              Generated: {new Date(report.generatedAt).toLocaleString()} | Role:{" "}
              {report.jobRole}
            </p>
          </div>

          {/* Summary Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            {[
              {
                label: "Overall Gap Score",
                value: report.summary.overallGapScore,
                unit: "/10",
                color: "#e63946",
              },
              {
                label: "Readiness",
                value: report.summary.readinessPercent,
                unit: "%",
                color: "#4361ee",
              },
              {
                label: "Assessment Score",
                value: report.summary.assessmentScore,
                unit: "",
                color: "#2dc653",
              },
            ].map((c, i) => (
              <div
                key={i}
                style={{
                  background: "#f4f6fb",
                  borderRadius: 10,
                  padding: "1rem",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>
                  {c.value}
                  {c.unit}
                </div>
                <div style={{ color: "#777", fontSize: 13 }}>{c.label}</div>
              </div>
            ))}
          </div>

          {/* Placement Readiness */}
          <div
            style={{
              background: report.summary.placementReady ? "#f0fff4" : "#fff0f0",
              border: `1.5px solid ${report.summary.placementReady ? "#2dc653" : "#e63946"}`,
              borderRadius: 10,
              padding: "1rem 1.5rem",
              marginBottom: "1.5rem",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontWeight: 600, fontSize: 16 }}>
              {report.summary.placementReady
                ? "✅ Placement Ready"
                : "⚠️ Not Yet Placement Ready"}
            </span>
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: gradeColor[report.summary.grade],
              }}
            >
              Grade: {report.summary.grade} |{" "}
              {report.summary.placementReadyScore}%
            </span>
          </div>

          {/* Skill Breakdown */}
          {report.skillBreakdown.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              <h3>🔍 Skill Breakdown</h3>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#4361ee", color: "#fff" }}>
                    <th style={th}>Skill</th>
                    <th style={th}>Required</th>
                    <th style={th}>Current</th>
                    <th style={th}>Gap</th>
                    <th style={th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.skillBreakdown.map((s, i) => (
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
                      <td style={td}>
                        <span
                          style={{
                            background:
                              s.gap === 0
                                ? "#d4edda"
                                : s.gap <= 2
                                  ? "#fff3cd"
                                  : "#f8d7da",
                            padding: "2px 10px",
                            borderRadius: 12,
                            fontSize: 12,
                          }}
                        >
                          {s.gap === 0
                            ? "Met"
                            : s.gap <= 2
                              ? "Partial"
                              : "Needs Work"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Recent Alerts */}
          {report.recentAlerts.length > 0 && (
            <div>
              <h3>🔔 Recent Alerts</h3>
              {report.recentAlerts.map((a, i) => (
                <div
                  key={i}
                  style={{
                    background: "#f4f6fb",
                    borderRadius: 8,
                    padding: "0.7rem 1rem",
                    marginBottom: "0.5rem",
                    borderLeft: `4px solid ${a.severity === "Critical" ? "#e63946" : a.severity === "Warning" ? "#f4a261" : "#2dc653"}`,
                  }}
                >
                  <strong>{a.severity}:</strong> {a.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const th = { padding: "10px 14px", textAlign: "left" };
const td = { padding: "8px 14px", textAlign: "left" };
