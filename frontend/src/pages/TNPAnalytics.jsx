import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4"];

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className={`bg-gray-900 border border-gray-800 rounded-2xl p-6 flex items-start gap-4`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color} shrink-0`}>
      {icon}
    </div>
    <div>
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-sm font-medium text-gray-300">{label}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  </div>
);

export default function TNPAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/analytics/overview", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <p className="text-red-400 font-medium">{error}</p>
          <button onClick={() => window.history.back()} className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-lg">
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

  const { overview, departmentData, monthlyJobData, monthlyAppData, applicationStatusData, topRecruiters } = data;

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <button
              onClick={() => window.history.back()}
              className="text-sm text-gray-400 hover:text-white transition mb-3 flex items-center gap-1"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-3xl font-black">📊 Placement Analytics</h1>
            <p className="text-gray-400 mt-1">Real-time placement intelligence dashboard</p>
          </div>
          <div className="text-right text-xs text-gray-500">
            Last updated: {new Date().toLocaleString()}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon="🎓" label="Total Students" value={overview.totalStudents} sub="Registered" color="bg-blue-900/60" />
          <StatCard icon="✅" label="Eligible Students" value={overview.eligibleStudents} sub={`${overview.totalStudents > 0 ? Math.round((overview.eligibleStudents/overview.totalStudents)*100) : 0}% of total`} color="bg-emerald-900/60" />
          <StatCard icon="💼" label="Open Jobs" value={overview.openJobs} sub={`${overview.totalJobs} total posted`} color="bg-purple-900/60" />
          <StatCard icon="🤝" label="Offers Made" value={overview.offeredCount} sub={`${overview.placementRate}% placement rate`} color="bg-yellow-900/60" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard icon="📄" label="Total Applications" value={overview.totalApplications} color="bg-indigo-900/60" />
          <StatCard icon="🔍" label="Shortlisted" value={overview.shortlistedCount} color="bg-cyan-900/60" />
          <StatCard icon="❌" label="Rejected" value={overview.rejectedCount} color="bg-red-900/60" />
          <StatCard icon="🏢" label="Recruiters" value={overview.totalRecruiters} color="bg-orange-900/60" />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Department-wise Students */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-6">Department-wise Students</h3>
            {departmentData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-gray-500">No department data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={departmentData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="department" stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <YAxis stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 12, color: "#fff" }}
                  />
                  <Legend wrapperStyle={{ color: "#9ca3af", fontSize: 12 }} />
                  <Bar dataKey="total" name="Total" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="eligible" name="Eligible" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Application Status Pie */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-6">Application Status Breakdown</h3>
            {applicationStatusData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-gray-500">No applications yet</div>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="60%" height={220}>
                  <PieChart>
                    <Pie
                      data={applicationStatusData}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={50}
                    >
                      {applicationStatusData.map((entry, index) => (
                        <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 12, color: "#fff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {applicationStatusData.map((item, i) => (
                    <div key={item.status} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-gray-300 flex-1">{item.status}</span>
                      <span className="font-bold text-white">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Job Postings */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-6">Job Postings — Last 6 Months</h3>
            {monthlyJobData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-gray-500">No job data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyJobData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="month" stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <YAxis stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 12, color: "#fff" }} />
                  <Line type="monotone" dataKey="jobs" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: "#8b5cf6", r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Monthly Applications */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-6">Applications — Last 6 Months</h3>
            {monthlyAppData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-gray-500">No application data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyAppData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="month" stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <YAxis stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 12, color: "#fff" }} />
                  <Line type="monotone" dataKey="applications" stroke="#10b981" strokeWidth={3} dot={{ fill: "#10b981", r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top Recruiters */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-6">🏢 Top Recruiting Companies</h3>
          {topRecruiters.length === 0 ? (
            <p className="text-gray-500">No recruiter data yet.</p>
          ) : (
            <div className="space-y-3">
              {topRecruiters.map((r, i) => (
                <div key={r.company} className="flex items-center gap-4">
                  <span className="w-6 text-center font-black text-gray-500 text-sm">#{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-semibold text-gray-200">{r.company}</span>
                      <span className="text-sm font-bold text-blue-400">{r.jobs} jobs</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                        style={{ width: `${(r.jobs / topRecruiters[0].jobs) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
