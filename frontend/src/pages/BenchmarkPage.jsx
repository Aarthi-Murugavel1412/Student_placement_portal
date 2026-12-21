// frontend/src/pages/BenchmarkPage.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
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

export default function BenchmarkPage() {
  const [data, setData] = useState(null);
  const [jobRole, setJobRole] = useState("Software Engineer");

  const studentId = JSON.parse(localStorage.getItem("user"))?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchBenchmark = async () => {
    try {
      const res = await axios.get("/api/benchmark", {
        params: { studentId, jobRole },
        headers,
      });
      setData(res.data);
    } catch {}
  };

  useEffect(() => { fetchBenchmark(); }, [jobRole, fetchBenchmark]);

  const chartData = data
    ? [
        {
          metric: "Gap Score",
          You: data.student.gapScore,
          Batch: data.batch.gapScore,
        },
        {
          metric: "Readiness %",
          You: data.student.readiness,
          Batch: data.batch.readiness,
        },
        {
          metric: "Assessment %",
          You: data.student.assessment,
          Batch: data.batch.assessment,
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
      <h2 style={{ color: "#1a1a2e" }}>👥 Peer Benchmarking</h2>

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

      {data && (
        <>
          {/* Rank Card */}
          <div
            style={{
              background: "#f4f6fb",
              borderRadius: 12,
              padding: "1.5rem",
              marginBottom: "1.5rem",
              display: "flex",
              gap: "2rem",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 42, fontWeight: 800, color: "#4361ee" }}>
                #{data.rank}
              </div>
              <div style={{ color: "#777" }}>Your Rank</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 42, fontWeight: 800, color: "#1a1a2e" }}>
                {data.totalStudents}
              </div>
              <div style={{ color: "#777" }}>Total Students</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 42, fontWeight: 800, color: "#2dc653" }}>
                {data.totalStudents > 0
                  ? Math.round((1 - (data.rank - 1) / data.totalStudents) * 100)
                  : 0}
                %
              </div>
              <div style={{ color: "#777" }}>Percentile</div>
            </div>
          </div>

          {/* Bar Chart */}
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="metric" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="You" fill="#4361ee" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Batch" fill="#f4a261" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
}

