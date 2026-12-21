import { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function RecruiterDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [students, setStudents] = useState([]);
  const [recruiterSkills, setRecruiterSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sortBy, setSortBy] = useState("score"); // "score" or "name"
  const [hiringStudent, setHiringStudent] = useState(null);
  const [hiringLoading, setHiringLoading] = useState(false);

  const token = localStorage.getItem("token");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch recruiter profile to get skills
      const profileRes = await axios.get("http://localhost:5000/api/recruiter/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecruiterSkills(profileRes.data.profile.skills || []);

      const res = await axios.get(
        "http://localhost:5000/api/recruiter/students",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setStudents(res.data.students);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch data");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token, fetchData]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handleHireStudent = async (student) => {
    setHiringLoading(true);
    setError("");
    try {
      const hired_skills = student.skills.map((s) => s.skill);
      const res = await axios.post(
        "http://localhost:5000/api/recruiter/hire",
        {
          student_id: student.user._id,
          student_name: student.user.full_name,
          student_email: student.user.email,
          hired_skills: hired_skills,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSuccess(`${student.user.full_name} hired successfully!`);
      setHiringStudent(null);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to hire student");
    } finally {
      setHiringLoading(false);
    }
  };

  const sortedStudents = [...students].sort((a, b) => {
    if (sortBy === "score") {
      return b.averageScore - a.averageScore;
    }
    return a.user.full_name.localeCompare(b.user.full_name);
  });

  return (
    <div className="min-h-screen bg-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-blue-700 mb-2">
            Recruiter Dashboard
          </h1>
          <p className="text-gray-500 mb-4">
            Secwa Placement Management Platform
          </p>
          <p className="text-lg font-medium text-gray-700">
            Welcome, <span className="text-blue-600">{user?.full_name}</span>!
          </p>
          <p className="text-sm text-gray-500 mb-6">Role: {user?.role}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => (window.location.href = "/recruiter-profile")}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition"
            >
              👔 My Profile
            </button>
            <button
              onClick={() => fetchData()}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition"
            >
              👥 Refresh Students
            </button>
             <button
              onClick={() => (window.location.href = "/job-management")}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition shadow-md"
            >
              💼 Manage Job Openings & Applicants
            </button>
            <button
              onClick={() => window.location.href = '/placement-eligibility'}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition"
            >
              🎓 Eligibility Filter (1 Arrear)
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-4 rounded-lg transition"
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 text-red-600 p-4 rounded-lg mb-6">
            ❌ {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-6">
            ✅ {success}
          </div>
        )}

        <div className="bg-white shadow-lg rounded-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-blue-700">
              Elite Students - {recruiterSkills.length > 0 ? recruiterSkills.join(", ") : "All Skills"}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setSortBy("score")}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  sortBy === "score"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Sort by Score
              </button>
              <button
                onClick={() => setSortBy("name")}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  sortBy === "name"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Sort by Name
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading students...</p>
            </div>
          ) : sortedStudents.length === 0 ? (
            <p className="text-center text-gray-500 py-12 text-lg">
              No students found with excellence in the specified skills.
            </p>
          ) : (
            <div>
              <p className="text-sm text-gray-600 mb-4">
                Found {sortedStudents.length} student(s) with excellence in{" "}
                {recruiterSkills.length > 0
                  ? recruiterSkills.slice(0, 3).join(", ") + (recruiterSkills.length > 3 ? "..." : "")
                  : "target skills"}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedStudents.map((student, index) => (
                  <div
                    key={student.user._id}
                    className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-5 hover:shadow-lg transition"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-gray-800">
                          {student.user.full_name}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {student.user.email}
                        </p>
                      </div>
                      <span className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        Expert Skills:
                      </p>
                      <div className="space-y-2">
                        {student.skills.map((skill, idx) => (
                          <div key={idx} className="bg-white rounded p-2">
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-sm font-medium text-gray-700">
                                {skill.skill}
                              </span>
                              <span
                                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                  skill.proficiency === "Expert"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-blue-100 text-blue-700"
                                }`}
                              >
                                {skill.proficiency}
                              </span>
                              {skill.is_verified && (
                                <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded ml-1">
                                  ✓ Verified
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full"
                                  style={{
                                    width: `${Math.min(
                                      skill.total_score,
                                      100,
                                    )}%`,
                                  }}
                                ></div>
                              </div>
                              <span className="text-xs font-bold text-gray-700 whitespace-nowrap">
                                {skill.total_score.toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t-2 border-blue-200 pt-3">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold text-gray-700">
                          Overall Score:
                        </span>
                        <span className="text-xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text">
                          {student.averageScore.toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-3">
                        Avg of {student.skillCount} skill
                        {student.skillCount > 1 ? "s" : ""}
                      </p>
                      <button
                        onClick={() => handleHireStudent(student)}
                        disabled={hiringLoading}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-2 rounded-lg transition disabled:opacity-50"
                      >
                        {hiringLoading ? "Hiring..." : "✓ Hire Student"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
