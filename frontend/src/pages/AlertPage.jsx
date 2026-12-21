// frontend/src/pages/AlertPage.jsx
import { useState, useEffect } from "react";
import axios from "axios";

const severityStyle = {
  Critical: { bg: "#fff0f0", border: "#e63946", icon: "??" },
  Warning: { bg: "#fff8f0", border: "#f4a261", icon: "??" },
  Info: { bg: "#f0fff4", border: "#2dc653", icon: "??" },
};

const jobRoles = [
  "Software Engineer",
  "Data Analyst",
  "Full Stack Developer",
  "Cloud Engineer",
];

export default function AlertPage() {
  const [alerts, setAlerts] = useState([]);
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [loading, setLoading] = useState(false);

  const studentId = JSON.parse(localStorage.getItem("user"))?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchAlerts = async () => {
    const res = await axios.get(`/api/alerts/${studentId}`, { headers });
    setAlerts(res.data);
  };

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      await axios.post(
        "/api/alerts/generate",
        { studentId, jobRole },
        { headers },
      );
      await fetchAlerts();
    } catch {
      alert("Error generating alerts");
    }
    setLoading(false);
  };
  return (
    <div className="min-h-screen bg-blue-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-blue-700 mb-6">Skill Alerts</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex gap-4 items-end mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Role
              </label>
              <select
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {jobRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Generating..." : "Generate Alerts"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {alerts.map((alert, index) => {
            const style = severityStyle[alert.severity] || severityStyle.Info;
            return (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md p-4 border-l-4"
                style={{ borderLeftColor: style.border }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{style.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="px-2 py-1 rounded text-xs font-medium"
                        style={{
                          backgroundColor: style.bg,
                          color: style.border,
                        }}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(alert.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {alert.title}
                    </h3>
                    <p className="text-gray-600">{alert.message}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {alerts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No alerts generated yet.</p>
            <p className="text-sm text-gray-400 mt-1">
              Click "Generate Alerts" to check your skill gaps.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
