import { useState, useEffect } from "react";
import axios from "axios";

export default function ModificationHistory() {
  const [myHistory, setMyHistory] = useState([]);
  const [allHistory, setAllHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("my");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMyHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMyHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/modifications/my-modifications",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setMyHistory(res.data.history);
    } catch (err) {
      setError("Failed to fetch modification history");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/modifications/all-modifications",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAllHistory(res.data.history);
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
    else fetchAllHistory();
  };

  const getActionColor = (action) => {
    switch (action) {
      case "CREATED":
        return "bg-green-100 text-green-700";
      case "UPDATED":
        return "bg-yellow-100 text-yellow-700";
      case "DELETED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case "CREATED":
        return "➕";
      case "UPDATED":
        return "✏️";
      case "DELETED":
        return "🗑️";
      default:
        return "📌";
    }
  };

  const displayData = activeTab === "my" ? myHistory : allHistory;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-gray-700 text-center mb-1">
            ✏️ Data Modification History
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Track all data changes made by users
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
              My Changes
            </button>

            {user?.role === "tnp_officer" && (
              <button
                onClick={() => handleTabChange("all")}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                  activeTab === "all"
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                All Users Changes
              </button>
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

          {!loading && displayData.length === 0 && (
            <p className="text-center text-gray-400 text-sm">
              No modification history found!
            </p>
          )}

          <div className="space-y-4">
            {displayData.map((record) => (
              <div
                key={record._id}
                className="border rounded-lg p-4 bg-gray-50"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-xs font-bold px-2 py-1 rounded-full ${getActionColor(record.action)}`}
                    >
                      {getActionIcon(record.action)} {record.action}
                    </span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      {record.modified_section}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(record.modified_at).toLocaleString()}
                  </span>
                </div>

                {/* User info for TNP */}
                {activeTab === "all" && (
                  <div className="flex space-x-4 text-xs text-gray-500 mb-3">
                    <span>📧 {record.user_email}</span>
                    <span>👤 {record.user_role}</span>
                  </div>
                )}

                {/* Old vs New Data */}
                <div className="grid grid-cols-2 gap-3">
                  {record.old_data && (
                    <div className="bg-red-50 p-3 rounded-lg">
                      <p className="text-xs font-bold text-red-600 mb-2">
                        Before Change:
                      </p>
                      {Object.entries(record.old_data).map(
                        ([key, value]) =>
                          !["_id", "user_id", "__v"].includes(key) && (
                            <p key={key} className="text-xs text-gray-600">
                              <span className="font-medium capitalize">
                                {key.replace(/_/g, " ")}:
                              </span>{" "}
                              {value?.toString()}
                            </p>
                          ),
                      )}
                    </div>
                  )}

                  {record.new_data && (
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-xs font-bold text-green-600 mb-2">
                        After Change:
                      </p>
                      {Object.entries(record.new_data).map(
                        ([key, value]) =>
                          !["_id", "user_id", "__v"].includes(key) && (
                            <p key={key} className="text-xs text-gray-600">
                              <span className="font-medium capitalize">
                                {key.replace(/_/g, " ")}:
                              </span>{" "}
                              {value?.toString()}
                            </p>
                          ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
