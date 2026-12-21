import { useNavigate } from "react-router-dom";
export default function StudentDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-blue-700 mb-2">
          Student Dashboard
        </h1>
        <p className="text-gray-500 mb-4">
          Secwa Placement Management Platform
        </p>
        <p className="text-lg font-medium text-gray-700">
          Welcome, <span className="text-blue-600">{user?.full_name}</span>!
        </p>
        <p className="text-sm text-gray-500 mb-6">Role: {user?.role}</p>

        <div className="space-y-3">
          <button
            onClick={() => navigate("/student-profile")}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📋 My Profile
          </button>
          <button
            onClick={() => navigate("/file-upload")}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📁 Upload Files
          </button>
          <button
            onClick={() => navigate("/expertise-form")}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🎯 My Technical Expertise
          </button>
          <button
            onClick={() => navigate("/expertise-score")}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🏆 My Expertise Scores
          </button>
          <button
            onClick={() => navigate("/skill-map")}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🗺️ My Skill Map
          </button>

          {/* ── Analytics & Recommendations ── */}
          <hr className="border-gray-200 my-1" />
          <button
            onClick={() => navigate("/semester")}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 rounded-lg transition"
          >
            🎓 Semester Skill Tracker
          </button>
          <button
            onClick={() => navigate("/progress")}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition"
          >
            📊 Analytics Dashboard
          </button>
          <button
            onClick={() => navigate("/course-recommendations")}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 rounded-lg transition"
          >
            💡 Course Recommendations
          </button>
          <button
            onClick={() => navigate("/jobs")}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 rounded-lg transition shadow-md"
          >
            💼 Placement Job Board & Apply
          </button>
          <button
            onClick={() => (window.location.href = "/job-roles")}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
          >
            💼 Job Role Requirements
          </button>
          <button
            onClick={() => (window.location.href = "/ai-predictor")}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🤖 AI Placement Predictor
          </button>
          <button
            onClick={() => navigate("/gap-analysis")}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📊 Skill Gap Analysis
          </button>
          <button
            onClick={() => navigate("/skillgap")}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📉 Skill Gap Analysis
          </button>
          <hr className="border-gray-200 my-1" />

          <button
            onClick={() => navigate("/badges")}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🏅 My Badges
          </button>
          <button
            onClick={() => navigate("/login-history")}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🔐 Login History
          </button>
          <button
            onClick={() => navigate("/recommendations")}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🎯 My Recommendations
          </button>
          <button
            onClick={() => navigate("/proficiency-standards")}
            className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📊 Proficiency Standards
          </button>
          <button
            onClick={() => navigate("/cybersecurity-experts")}
            className="w-full bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 rounded-lg transition"
          >
            🔐 Cybersecurity Experts Finder
          </button>
          <button
            onClick={handleLogout}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
