import { useState, useEffect } from "react";
import axios from "axios";

export default function PlacementEligibility() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchEligibleStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [updating, setUpdating] = useState(false);

  const fetchEligibleStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/placement/filter-arrears", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data.students);
      setError("");
    } catch (err) {
      setError("Failed to fetch eligible students. Access denied!");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAllEligible = async () => {
    if (!window.confirm("Mark all filtered students as eligible for this recruitment?")) return;
    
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
      fetchEligibleStudents();
    } catch (err) {
      alert("Failed to update eligibility status.");
    } finally {
      setUpdating(false);
    }
  };

  const exportCSV = () => {
    const headers = ["Name", "Department", "Arrears", "Email", "CGPA", "Eligibility Status"];
    const rows = students.map(s => [
      s.full_name,
      s.department,
      s.arrears,
      s.email,
      s.cgpa || "N/A",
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
    link.setAttribute("download", `eligible_students_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const grouped = {
    CSE: students.filter(s => s.department === 'CSE'),
    ECE: students.filter(s => s.department === 'ECE'),
    ME: students.filter(s => s.department === 'ME'),
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-indigo-900 flex items-center">
                <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">🎓</span>
                Placement Eligibility Filtering
              </h1>
              <p className="text-gray-500 mt-2 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Criteria: Exactly 1 Arrear | Departments: CSE, ECE, ME
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={markAllEligible}
                disabled={students.length === 0 || updating}
                className={`bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-xl transition shadow-md flex items-center ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {updating ? 'Processing...' : '✅ Approve All'}
              </button>
              <button
                onClick={exportCSV}
                disabled={students.length === 0}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-6 rounded-xl transition shadow-md flex items-center"
              >
                📥 Export CSV
              </button>
              <button
                onClick={() => {
                  const role = JSON.parse(localStorage.getItem('user'))?.role;
                  if (role === 'recruiter') window.location.href = '/recruiter-dashboard';
                  else if (role === 'tnp_officer') window.location.href = '/tnp-dashboard';
                  else if (role === 'faculty') window.location.href = '/faculty-dashboard';
                  else window.history.back();
                }}
                className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold py-2 px-6 rounded-xl transition shadow-sm"
              >
                Dashboard
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 border border-red-100 flex items-center">
              <span className="text-xl mr-3">⚠️</span> {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-indigo-600 font-bold">...</div>
              </div>
              <p className="text-gray-500 mt-6 font-medium animate-pulse">Scanning academic records...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-gray-400 text-lg font-medium">No students found matching the specific recruitment criteria.</p>
            </div>
          ) : (
            <div className="space-y-10">
              {/* Segregated Lists */}
              {Object.entries(grouped).map(([dept, deptStudents]) => (
                deptStudents.length > 0 && (
                  <div key={dept} className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                    <div className={`px-6 py-4 flex justify-between items-center ${
                      dept === 'CSE' ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-100' :
                      dept === 'ECE' ? 'bg-indigo-50 text-indigo-800 border-b border-indigo-100' :
                      'bg-orange-50 text-orange-800 border-b border-orange-100'
                    }`}>
                      <h2 className="text-xl font-bold flex items-center">
                        <span className="mr-2">{dept === 'CSE' ? '💻' : dept === 'ECE' ? '⚡' : '⚙️'}</span>
                        {dept} Department
                      </h2>
                      <span className="bg-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                        {deptStudents.length} Candidates
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                          <tr>
                            <th className="px-6 py-4 font-semibold">Student Name</th>
                            <th className="px-6 py-4 font-semibold">Arrears</th>
                            <th className="px-6 py-4 font-semibold">Email Contact</th>
                            <th className="px-6 py-4 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {deptStudents.map((student) => (
                            <tr key={student._id} className="hover:bg-gray-50 transition group">
                              <td className="px-6 py-4">
                                <div className="font-semibold text-gray-900">{student.full_name}</div>
                                <div className="text-xs text-gray-400">CGPA: {student.cgpa || 'N/A'}</div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-lg text-xs font-bold border border-amber-200">
                                  {student.arrears} Backlog
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <a href={`mailto:${student.email}`} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center">
                                  <span className="mr-2">📧</span> {student.email}
                                </a>
                              </td>
                              <td className="px-6 py-4">
                                {student.is_placement_eligible ? (
                                  <span className="text-green-600 font-bold text-xs flex items-center">
                                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span> Approved
                                  </span>
                                ) : (
                                  <span className="text-gray-400 font-medium text-xs flex items-center">
                                    <span className="w-2 h-2 bg-gray-300 rounded-full mr-2"></span> Pending
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              ))}
              
              <div className="bg-indigo-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <div className="text-9xl">📊</div>
                </div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold mb-4 flex items-center">
                    <span className="mr-3">🚀</span> Recruitment Readiness Report
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
                      <p className="text-indigo-200 text-sm mb-1">Total Candidates</p>
                      <p className="text-3xl font-black">{students.length}</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
                      <p className="text-indigo-200 text-sm mb-1">Departments Covered</p>
                      <p className="text-3xl font-black">{Object.values(grouped).filter(g => g.length > 0).length}</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
                      <p className="text-indigo-200 text-sm mb-1">Avg. CGPA (Filtered)</p>
                      <p className="text-3xl font-black">
                        {(students.reduce((acc, s) => acc + (parseFloat(s.cgpa) || 0), 0) / (students.length || 1)).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
