import { useState, useEffect } from "react";
import axios from "axios";

export default function AuditReport() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("summary");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/audit/report", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReport(res.data.report);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-1">
              🛡️ Security Audit Report
            </h1>
            <p className="text-gray-500 text-sm">
              Secwa Placement Management Platform
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Generated: {new Date().toLocaleString()}
            </p>
          </div>

          <button
            onClick={() => window.history.back()}
            className="mb-6 text-blue-600 text-sm hover:underline"
          >
            ← Back to Dashboard
          </button>

          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">
              ❌ {error}
            </div>
          )}

          {loading && (
            <p className="text-center text-gray-400">Generating report...</p>
          )}

          {report && (
            <>
              {/* Tab Navigation */}
              <div className="flex space-x-2 mb-6 overflow-x-auto">
                {[
                  { key: "summary", label: "👥 Users" },
                  { key: "login", label: "🔐 Logins" },
                  { key: "access", label: "👁️ Access" },
                  { key: "modifications", label: "✏️ Changes" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveSection(tab.key)}
                    className={`px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition ${
                      activeSection === tab.key
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* SECTION 1: User Summary */}
              {activeSection === "summary" && (
                <div>
                  <h2 className="text-lg font-bold text-gray-700 mb-4">
                    👥 User Summary
                  </h2>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {[
                      {
                        label: "Total Users",
                        value: report.user_summary.total_users,
                        color: "bg-blue-500",
                      },
                      {
                        label: "Students",
                        value: report.user_summary.students,
                        color: "bg-green-500",
                      },
                      {
                        label: "Faculty",
                        value: report.user_summary.faculty,
                        color: "bg-yellow-500",
                      },
                      {
                        label: "TNP Officers",
                        value: report.user_summary.tnp_officers,
                        color: "bg-purple-500",
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`${stat.color} text-white rounded-xl p-4 text-center`}
                      >
                        <p className="text-3xl font-bold">{stat.value}</p>
                        <p className="text-sm mt-1">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 2: Login Summary */}
              {activeSection === "login" && (
                <div>
                  <h2 className="text-lg font-bold text-gray-700 mb-4">
                    🔐 Login Summary
                  </h2>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-green-500 text-white rounded-xl p-4 text-center">
                      <p className="text-3xl font-bold">
                        {report.login_summary.total_successful_logins}
                      </p>
                      <p className="text-sm mt-1">Successful Logins</p>
                    </div>
                    <div className="bg-red-500 text-white rounded-xl p-4 text-center">
                      <p className="text-3xl font-bold">
                        {report.login_summary.total_failed_logins}
                      </p>
                      <p className="text-sm mt-1">Failed Attempts</p>
                    </div>
                  </div>

                  {/* Recent Logins */}
                  <h3 className="font-bold text-gray-600 mb-3 text-sm">
                    Recent Successful Logins:
                  </h3>
                  <div className="space-y-2 mb-4">
                    {report.login_summary.recent_logins.map((log) => (
                      <div
                        key={log._id}
                        className="bg-green-50 border border-green-200 rounded-lg p-3"
                      >
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-gray-700">
                            📧 {log.user_email}
                          </span>
                          <span className="text-gray-400">
                            {new Date(log.login_time).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          👤 {log.user_role} | 🌐 {log.ip_address}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Failed Attempts */}
                  <h3 className="font-bold text-gray-600 mb-3 text-sm">
                    Recent Failed Attempts:
                  </h3>
                  <div className="space-y-2">
                    {report.login_summary.recent_failed_attempts.map((log) => (
                      <div
                        key={log._id}
                        className="bg-red-50 border border-red-200 rounded-lg p-3"
                      >
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-gray-700">
                            📧 {log.user_email}
                          </span>
                          <span className="text-gray-400">
                            {new Date(log.login_time).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          🌐 {log.ip_address}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 3: Access Summary */}
              {activeSection === "access" && (
                <div>
                  <h2 className="text-lg font-bold text-gray-700 mb-4">
                    👁️ Access Summary
                  </h2>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                      {
                        label: "Total Events",
                        value: report.access_summary.total_access_events,
                        color: "bg-blue-500",
                      },
                      {
                        label: "Profile Views",
                        value: report.access_summary.profile_views,
                        color: "bg-yellow-500",
                      },
                      {
                        label: "Profile Edits",
                        value: report.access_summary.profile_edits,
                        color: "bg-orange-500",
                      },
                      {
                        label: "File Uploads",
                        value: report.access_summary.file_uploads,
                        color: "bg-green-500",
                      },
                      {
                        label: "File Deletes",
                        value: report.access_summary.file_deletes,
                        color: "bg-red-500",
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`${stat.color} text-white rounded-xl p-3 text-center`}
                      >
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-xs mt-1">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Recent Access */}
                  <h3 className="font-bold text-gray-600 mb-3 text-sm">
                    Recent Access Events:
                  </h3>
                  <div className="space-y-2">
                    {report.access_summary.recent_access.map((log) => (
                      <div
                        key={log._id}
                        className="bg-gray-50 border rounded-lg p-3"
                      >
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-blue-600">
                            {log.action}
                          </span>
                          <span className="text-gray-400">
                            {new Date(log.accessed_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          📧 {log.user_email} | 👤 {log.user_role}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 4: Modifications Summary */}
              {activeSection === "modifications" && (
                <div>
                  <h2 className="text-lg font-bold text-gray-700 mb-4">
                    ✏️ Data Modification Summary
                  </h2>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {[
                      {
                        label: "Total Changes",
                        value: report.modification_summary.total_modifications,
                        color: "bg-blue-500",
                      },
                      {
                        label: "Created",
                        value: report.modification_summary.created,
                        color: "bg-green-500",
                      },
                      {
                        label: "Updated",
                        value: report.modification_summary.updated,
                        color: "bg-yellow-500",
                      },
                      {
                        label: "Deleted",
                        value: report.modification_summary.deleted,
                        color: "bg-red-500",
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`${stat.color} text-white rounded-xl p-4 text-center`}
                      >
                        <p className="text-3xl font-bold">{stat.value}</p>
                        <p className="text-sm mt-1">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Recent Modifications */}
                  <h3 className="font-bold text-gray-600 mb-3 text-sm">
                    Recent Modifications:
                  </h3>
                  <div className="space-y-2">
                    {report.modification_summary.recent_modifications.map(
                      (mod) => (
                        <div
                          key={mod._id}
                          className="bg-gray-50 border rounded-lg p-3"
                        >
                          <div className="flex justify-between text-xs mb-1">
                            <div className="flex space-x-2">
                              <span
                                className={`font-bold px-2 py-0.5 rounded-full ${
                                  mod.action === "CREATED"
                                    ? "bg-green-100 text-green-700"
                                    : mod.action === "UPDATED"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : "bg-red-100 text-red-700"
                                }`}
                              >
                                {mod.action}
                              </span>
                              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                {mod.modified_section}
                              </span>
                            </div>
                            <span className="text-gray-400">
                              {new Date(mod.modified_at).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            📧 {mod.user_email} | 👤 {mod.user_role}
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}

              {/* Refresh Button */}
              <button
                onClick={fetchReport}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
              >
                🔄 Refresh Report
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
