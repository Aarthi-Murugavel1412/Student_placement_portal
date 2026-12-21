import { useState, useEffect } from "react";
import axios from "axios";

export default function LoginHistory() {
  const [myHistory, setMyHistory] = useState([]);
  const [allHistory, setAllHistory] = useState([]);
  const [failedAttempts, setFailedAttempts] = useState([]);
  const [activeTab, setActiveTab] = useState("my");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMyHistory();
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMyHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/history/my-history",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setMyHistory(res.data.history);
    } catch (err) {
      setError("Failed to fetch login history");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/history/all-history",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAllHistory(res.data.history);
    } catch (err) {
      setError("Access denied!");
    } finally {
      setLoading(false);
    }
  };

  const fetchFailedAttempts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/history/failed-attempts",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setFailedAttempts(res.data.failed);
    } catch (err) {
      setError("Access denied!");
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError("");
    if (tab === "my") fetchMyHistory();
    else if (tab === "all") fetchAllHistory();
    else if (tab === "failed") fetchFailedAttempts();
  };

  const getDisplayData = () => {
    if (activeTab === "my") return myHistory;
    if (activeTab === "all") return allHistory;
    if (activeTab === "failed") return failedAttempts;
    return [];
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-gray-700 text-center mb-1">
            🔐 Login History
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Track all login & logout activity
          </p>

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
              My History
            </button>

            {user?.role === "tnp_officer" && (
              <>
                <button
                  onClick={() => handleTabChange("all")}
                  className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                    activeTab === "all"
                      ? "bg-purple-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  All Users
                </button>

                <button
                  onClick={() => handleTabChange("failed")}
                  className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                    activeTab === "failed"
                      ? "bg-red-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  Failed Attempts
                </button>
              </>
            )}
          </div>

          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">
              ❌ {error}
            </div>
          )}

          {loading && (
            <p className="text-center text-gray-400 text-sm">Loading...</p>
          )}

          {/* History List */}
          {!loading && getDisplayData().length === 0 && (
            <p className="text-center text-gray-400 text-sm">
              No login history found!
            </p>
          )}

          <div className="space-y-3">
            {getDisplayData().map((log) => (
              <div
                key={log._id}
                className={`border rounded-lg p-4 ${
                  log.status === "failed"
                    ? "bg-red-50 border-red-200"
                    : "bg-green-50 border-green-200"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full ${
                      log.status === "failed"
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {log.status === "failed" ? "❌ FAILED" : "✅ SUCCESS"}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(log.login_time).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                  <span>📧 {log.user_email}</span>
                  <span>👤 {log.user_role}</span>
                  <span>🌐 IP: {log.ip_address}</span>
                  {log.logout_time && (
                    <span>
                      🚪 Logout: {new Date(log.logout_time).toLocaleString()}
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-400 mt-1 truncate">
                  💻 {log.device_info}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
