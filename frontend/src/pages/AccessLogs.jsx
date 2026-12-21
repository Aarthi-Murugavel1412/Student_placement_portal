import { useState, useEffect } from "react";
import axios from "axios";

export default function AccessLogs() {
  const [logs, setLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("my");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMyLogs();
  }, []);

  const fetchMyLogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/logs/my-logs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLogs(res.data.logs);
    } catch (err) {
      setError("Failed to fetch logs");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllLogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/logs/all-logs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllLogs(res.data.logs);
    } catch (err) {
      setError("Access denied or failed to fetch");
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError("");
    if (tab === "all") fetchAllLogs();
    else fetchMyLogs();
  };

  const getActionColor = (action) => {
    switch (action) {
      case "LOGIN":
        return "bg-blue-100 text-blue-700";
      case "VIEWED_PROFILE":
        return "bg-yellow-100 text-yellow-700";
      case "EDITED_PROFILE":
        return "bg-orange-100 text-orange-700";
      case "CREATED_PROFILE":
        return "bg-green-100 text-green-700";
      case "UPLOADED_FILE":
        return "bg-purple-100 text-purple-700";
      case "DELETED_FILE":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case "LOGIN":
        return "🔐";
      case "VIEWED_PROFILE":
        return "👁️";
      case "EDITED_PROFILE":
        return "✏️";
      case "CREATED_PROFILE":
        return "📋";
      case "UPLOADED_FILE":
        return "📁";
      case "DELETED_FILE":
        return "🗑️";
      default:
        return "📌";
    }
  };

  const displayLogs = activeTab === "my" ? logs : allLogs;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-gray-700 text-center mb-1">
            📊 Access Logs
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Track all sensitive data access activity
          </p>

          {/* Back Button */}
          <button
            onClick={() => window.history.back()}
            className="mb-4 text-blue-600 text-sm hover:underline"
          >
            ← Back to Dashboard
          </button>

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
              My Activity Logs
            </button>

            {/* Show All Logs tab only for TNP Officer */}
            {user?.role === "tnp_officer" && (
              <button
                onClick={() => handleTabChange("all")}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                  activeTab === "all"
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                All Users Logs
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">
              ❌ {error}
            </div>
          )}

          {loading && (
            <p className="text-center text-gray-400 text-sm">Loading logs...</p>
          )}

          {/* Logs List */}
          {!loading && displayLogs.length === 0 && (
            <p className="text-center text-gray-400 text-sm">
              No activity logs found!
            </p>
          )}

          <div className="space-y-3">
            {displayLogs.map((log) => (
              <div key={log._id} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full ${getActionColor(log.action)}`}
                  >
                    {getActionIcon(log.action)} {log.action}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(log.accessed_at).toLocaleString()}
                  </span>
                </div>

                <p className="text-sm text-gray-700">{log.description}</p>

                {activeTab === "all" && (
                  <div className="mt-2 flex space-x-4 text-xs text-gray-400">
                    <span>📧 {log.user_email}</span>
                    <span>👤 {log.user_role}</span>
                    <span>🌐 {log.ip_address}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
