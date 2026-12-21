import { useState, useEffect } from "react";
import axios from "axios";

export default function RecruitmentHub() {
  const [combinedData, setCombinedData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");
  const API_BASE = "http://localhost:5000/api";

  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [aiRes, cyberRes] = await Promise.all([
        axios.get(`${API_BASE}/placement/filter-ai-lab`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_BASE}/expertise/search/cybersecurity`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const aiStudents = (aiRes.data.students || []).map(s => ({
        ...s,
        recruitment_type: "AI Lab",
        metric_label: "Weighted Index",
        metric_value: s.total_formula_score,
        color: "blue"
      }));

      const cyberStudents = (cyberRes.data.data || []).map(s => ({
        ...s,
        recruitment_type: "Cybersecurity",
        metric_label: "Expert Skills",
        metric_value: s.cybersecurity_expert_count,
        color: "red"
      }));

      // Combine and sort by metric value descending
      const combined = [...aiStudents, ...cyberStudents].sort((a, b) => b.metric_value - a.metric_value);
      setCombinedData(combined);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to fetch recruitment data. Please ensure you are authorized.");
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (combinedData.length === 0) return;
    const headers = ["Candidate", "Email", "Department", "Recruitment Category", "Metric", "Score", "CGPA", "Status"];
    const rows = combinedData.map(item => [
      item.full_name,
      item.email,
      item.department,
      item.recruitment_type,
      item.metric_label,
      item.metric_value,
      item.cgpa || "N/A",
      item.is_placement_eligible ? "Approved" : "Pending"
    ]);
    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `master_recruitment_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="w-24 h-24 border-8 border-gray-200 border-t-gray-900 rounded-full animate-spin mb-8"></div>
        <p className="font-black text-sm uppercase tracking-[0.5em] animate-pulse">Building Unified Matrix...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8faff] p-8 md:p-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-8">
            <div>
                <h1 className="text-6xl font-black text-gray-900 tracking-tighter mb-2">
                    MASTER <span className="text-blue-600">RECRUITMENT</span> TABLE
                </h1>
                <p className="text-gray-500 font-bold uppercase tracking-[0.3em] text-xs">Unified Candidate Command Center</p>
            </div>
            <div className="flex gap-4">
                <button onClick={exportCSV} className="bg-emerald-600 text-white px-8 py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition">
                    📥 Export Full Report
                </button>
                <button onClick={() => window.location.href="/tnp-dashboard"} className="bg-gray-900 text-white px-8 py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition">
                    ← Dashboard
                </button>
            </div>
        </div>

        {error && (
            <div className="bg-red-50 border-2 border-red-100 text-red-600 p-8 rounded-[3rem] mb-12 font-bold flex items-center shadow-lg">
                <span className="mr-6 text-4xl">⚠️</span> {error}
            </div>
        )}

        {/* Master Table Container */}
        <div className="bg-white rounded-[3.5rem] shadow-2xl overflow-hidden border border-gray-100">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-900 text-white">
                            <th className="px-8 py-8 text-[10px] font-black uppercase tracking-widest">Candidate Information</th>
                            <th className="px-8 py-8 text-[10px] font-black uppercase tracking-widest">Branch</th>
                            <th className="px-8 py-8 text-[10px] font-black uppercase tracking-widest">Recruitment Category</th>
                            <th className="px-8 py-8 text-[10px] font-black uppercase tracking-widest text-center">Score / Metric</th>
                            <th className="px-8 py-8 text-[10px] font-black uppercase tracking-widest">CGPA</th>
                            <th className="px-8 py-8 text-[10px] font-black uppercase tracking-widest text-center">Status</th>
                            <th className="px-8 py-8 text-[10px] font-black uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {combinedData.map((item, idx) => (
                            <tr key={idx} className="hover:bg-blue-50/30 transition-colors group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 bg-${item.color}-100 text-${item.color}-700 rounded-2xl flex items-center justify-center font-black text-lg shadow-inner group-hover:bg-gray-900 group-hover:text-white transition-all`}>
                                            {item.full_name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-black text-gray-900 group-hover:text-blue-600 transition-colors">{item.full_name}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-black uppercase tracking-widest group-hover:bg-white transition-colors">
                                        {item.department || "N/A"}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-3 h-3 rounded-full bg-${item.color}-500 shadow-[0_0_8px_rgba(0,0,0,0.1)]`}></span>
                                        <span className="text-xs font-black text-gray-700 uppercase tracking-tight">{item.recruitment_type}</span>
                                    </div>
                                    <p className="text-[8px] text-gray-400 font-bold uppercase ml-5 tracking-tighter">{item.metric_label}</p>
                                </td>
                                <td className="px-8 py-6 text-center">
                                    <span className={`text-3xl font-black tracking-tighter text-${item.color}-700`}>
                                        {item.metric_value}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex flex-col">
                                        <span className="text-lg font-black text-gray-900">{item.cgpa || "N/A"}</span>
                                        <span className="text-[8px] text-gray-400 font-bold uppercase tracking-tighter">Decrypted Result</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-center">
                                    <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                        item.is_placement_eligible ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                                    }`}>
                                        {item.is_placement_eligible ? "Approved" : "Pending"}
                                    </span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <a href={`mailto:${item.email}`} className="inline-flex items-center justify-center w-10 h-10 bg-gray-50 text-gray-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                                        📧
                                    </a>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {combinedData.length === 0 && (
                <div className="p-24 text-center">
                    <div className="text-8xl mb-6 opacity-20">📂</div>
                    <h3 className="text-2xl font-black text-gray-300 uppercase tracking-widest">No candidates recorded in the master matrix</h3>
                </div>
            )}
        </div>

        {/* Footer info */}
        <div className="mt-24 pt-12 border-t border-gray-100 text-center text-gray-300 font-black text-[10px] uppercase tracking-[1em] mb-12">
            Placement Management System • Intelligent Unified Reporting
        </div>
      </div>
    </div>
  );
}
