import { useState, useEffect } from "react";
import axios from "axios";

export default function AILabFilter() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState('card'); // 'card' or 'table'
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchAILabStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [updating, setUpdating] = useState(false);

  const fetchAILabStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/placement/filter-ai-lab", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data.students);
      setError("");
    } catch (err) {
      setError("Failed to fetch AI Lab students. Ensure you have the required permissions.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAllEligible = async () => {
    if (!window.confirm("Mark all filtered students as eligible for AI Lab recruitment?")) return;
    
    setUpdating(true);
    try {
      const ids = students.map(s => s._id);
      await axios.post("http://localhost:5000/api/placement/update-eligibility", {
        studentIds: ids,
        isEligible: true
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("All students marked as eligible!");
      fetchAILabStudents();
    } catch (err) {
      alert("Failed to update eligibility status.");
    } finally {
      setUpdating(false);
    }
  };

  const exportCSV = () => {
    const headers = ["Name", "Department", "Email", "CGPA", "ML Score", "AI Lab Score", "Total Formula Score", "Status"];
    const rows = students.map(s => [
      s.full_name,
      s.department,
      s.email,
      s.cgpa || "N/A",
      s.ml_score,
      s.ai_lab_score,
      s.total_formula_score,
      s.is_placement_eligible ? "Approved" : "Pending"
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `ai_lab_students_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white shadow-2xl rounded-[3rem] p-10 border border-white/20 backdrop-blur-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
            <div>
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-700 flex items-center">
                <span className="bg-blue-100 text-blue-600 p-3 rounded-2xl mr-4 shadow-inner">🤖</span>
                AI Lab Recruitment
              </h1>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="bg-blue-50 text-blue-700 text-[10px] font-black px-3 py-1.5 rounded-xl border border-blue-100 uppercase tracking-widest">
                  ML Domain Knowledge
                </span>
                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-3 py-1.5 rounded-xl border border-indigo-100 uppercase tracking-widest">
                  CGPA Threshold &gt; 7.0
                </span>
                <span className="bg-purple-50 text-purple-700 text-[10px] font-black px-3 py-1.5 rounded-xl border border-purple-100 uppercase tracking-widest">
                  Lab Score &gt; 60%
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="flex bg-gray-100 p-1 rounded-2xl mr-2">
                <button 
                  onClick={() => setViewMode('card')}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition ${viewMode === 'card' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  Cards
                </button>
                <button 
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  Table
                </button>
              </div>
              <button
                onClick={markAllEligible}
                disabled={students.length === 0 || updating}
                className={`bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 px-6 rounded-2xl transition-all shadow-xl hover:shadow-indigo-200 flex items-center text-xs uppercase tracking-widest ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {updating ? 'Processing...' : '✅ Approve All'}
              </button>
              <button
                onClick={exportCSV}
                disabled={students.length === 0}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 px-6 rounded-2xl transition-all shadow-xl hover:shadow-emerald-200 flex items-center text-xs uppercase tracking-widest"
              >
                📥 Export
              </button>
              <button
                onClick={() => window.history.back()}
                className="bg-white text-gray-500 hover:bg-gray-50 font-black py-3 px-6 rounded-2xl transition-all border-2 border-gray-100 text-xs uppercase tracking-widest"
              >
                Back
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2rem] p-8 mb-12 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <div className="text-8xl">📊</div>
            </div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
              <div>
                <p className="text-blue-100 font-black uppercase tracking-widest text-[10px] mb-2">Recruitment Algorithm</p>
                <h3 className="text-2xl font-bold">Performance Weighted Index</h3>
                <p className="text-blue-100/80 text-sm mt-1 font-medium">
                  (CGPA / 7 * 40%) + (AI Lab Score / 100 * 60%) = Total 100%
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-8 py-4 rounded-3xl border border-white/20 text-center">
                <p className="text-4xl font-black">{students.length}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-100 mt-1">Qualified Candidates</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-6 rounded-[2rem] mb-8 border-2 border-red-100 flex items-center shadow-sm font-bold">
              <span className="text-2xl mr-4">❌</span> {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6"></div>
              <p className="text-indigo-600 font-black uppercase tracking-widest text-sm animate-pulse">Analyzing Performance Matrix...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-32 bg-gray-50 rounded-[3rem] border-4 border-dashed border-gray-100">
              <div className="text-8xl mb-6 opacity-20">🕵️‍♂️</div>
              <h3 className="text-2xl font-black text-gray-400">No candidates found</h3>
              <p className="text-gray-400 mt-3 font-medium">Verify that students have updated their AI Lab scores in their profiles.</p>
            </div>
          ) : viewMode === 'card' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {students.sort((a, b) => b.total_formula_score - a.total_formula_score).map((student) => (
                <div key={student._id} className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-xl hover:shadow-2xl transition-all group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 transition-all group-hover:scale-150 opacity-30"></div>
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all">
                        👤
                      </div>
                      <div className="text-right">
                        <p className="text-4xl font-black text-indigo-600 tracking-tighter">{student.total_formula_score}</p>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Weighted Score</p>
                      </div>
                    </div>

                    <h3 className="text-xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                      {student.full_name}
                    </h3>
                    <p className="text-xs text-gray-500 font-bold mb-6 tracking-wide">{student.department} • {student.email}</p>

                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest mb-2">
                          <span className="text-gray-400">Academic CGPA</span>
                          <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">{student.cgpa}</span>
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden shadow-inner">
                          <div className="bg-blue-500 h-full rounded-full transition-all duration-1000" style={{ width: `${(student.cgpa / 10) * 100}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest mb-2">
                          <span className="text-gray-400">AI Lab Assessment</span>
                          <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">{student.ai_lab_score}%</span>
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden shadow-inner">
                          <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: `${student.ai_lab_score}%` }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-50 flex justify-between items-center">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-xl uppercase tracking-widest border ${
                        student.is_placement_eligible ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {student.is_placement_eligible ? 'Eligible' : 'Pending'}
                      </span>
                      <a href={`mailto:${student.email}`} className="text-indigo-600 hover:text-indigo-800 text-xs font-black flex items-center transition uppercase tracking-widest">
                        Contact →
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-900 text-white">
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em]">Student Name</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em]">Department</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em]">CGPA</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em]">Lab Score</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em]">Index Score</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em]">Status</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {students.sort((a, b) => b.total_formula_score - a.total_formula_score).map((student) => (
                      <tr key={student._id} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center">
                            <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black mr-4 shadow-inner text-lg">
                              {student.full_name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-black text-gray-900 group-hover:text-indigo-600 transition-colors">{student.full_name}</p>
                              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-black uppercase tracking-widest">
                            {student.department}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="font-black text-blue-600">{student.cgpa}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="font-black text-emerald-600">{student.ai_lab_score}%</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xl font-black text-indigo-700 tracking-tighter">{student.total_formula_score}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                            student.is_placement_eligible ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {student.is_placement_eligible ? 'Eligible' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex justify-center gap-3">
                            <a href={`mailto:${student.email}`} className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                              📧
                            </a>
                            <button className="p-3 bg-gray-50 text-gray-600 rounded-2xl hover:bg-gray-900 hover:text-white transition-all shadow-sm">
                              👤
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
