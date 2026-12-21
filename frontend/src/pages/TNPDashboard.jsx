import axios from "axios";
export default function TNPDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-purple-50 flex flex-col items-center justify-center">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-purple-700 mb-2">
          TNP Officer Dashboard
        </h1>
        <p className="text-gray-500 mb-4">
          Secure Placement Management Platform
        </p>
        <p className="text-lg font-medium text-gray-700">
          Welcome, <span className="text-purple-600">{user?.full_name}</span>!
        </p>
        <p className="text-sm text-gray-500 mb-6">Role: {user?.role}</p>

        <div className="space-y-3">
          <button
            onClick={() => (window.location.href = "/tnp-profile")}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📋 My Profile
          </button>
          <button
            onClick={() => (window.location.href = "/file-upload")}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📁 Upload Files
          </button>
          <button
            onClick={async () => {
              const token = localStorage.getItem("token");
              try {
                const res = await axios.post(
                  "http://localhost:5000/api/expertise/seed-taxonomy",
                  {},
                  { headers: { Authorization: `Bearer ${token}` } },
                );
                alert(res.data.message);
                window.location.reload();
              } catch (err) {
                alert("Taxonomy seeding failed! Ensure you are logged in.");
              }
            }}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🚀 Initialize Platform Skills
          </button>
          <button
            onClick={async () => {
              const token = localStorage.getItem("token");
              try {
                const res = await axios.post(
                  "http://localhost:5000/api/quiz/seed-questions",
                  {},
                  { headers: { Authorization: `Bearer ${token}` } },
                );
                alert(res.data.message);
              } catch (err) {
                alert("Seed failed!");
              }
            }}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🌱 Seed Quiz Questions
          </button>
          <button
            onClick={async () => {
              const token = localStorage.getItem("token");
              try {
                const res = await axios.post(
                  "http://localhost:5000/api/jobroles/seed",
                  {},
                  { headers: { Authorization: `Bearer ${token}` } },
                );
                alert(res.data.message);
              } catch (err) {
                alert("Seed failed!");
              }
            }}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
          >
            💼 Seed Job Roles
          </button>
          <button
            onClick={() => (window.location.href = "/skill-map")}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🗺️ My Skill Map
          </button>
          <button
            onClick={() => (window.location.href = "/job-roles")}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
          >
            💼 Job Role Requirements
          </button>
          <button
            onClick={() => (window.location.href = "/invite-management")}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📨 Invite Faculty / Staff
          </button>
          <button
            onClick={() => (window.location.href = "/recruitment-hub")}
            className="w-full bg-gradient-to-r from-gray-800 to-gray-900 text-white font-black py-4 rounded-2xl transition shadow-2xl transform hover:-translate-y-1 mb-4 flex items-center justify-center gap-3"
          >
            🚀 Recruitment Command Center
          </button>
          <button
            onClick={() => (window.location.href = "/job-management")}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 rounded-xl transition shadow-md"
          >
            💼 Manage Job Listings & Applicants
          </button>
          <button
            onClick={() => (window.location.href = "/ai-predictor")}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🤖 AI Predictions Dashboard
          </button>
          <button
            onClick={() => (window.location.href = "/proficiency-standards")}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📊 Proficiency Standards
          </button>
          <button
            onClick={() => (window.location.href = "/login-history")}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🔐 Login History
          </button>
          <button
            onClick={() => (window.location.href = "/audit-report")}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🛡️ Security Audit Report
          </button>
          <button
            onClick={handleLogout}
            className="w-full bg-gray-700 hover:bg-gray-800 text-white font-semibold py-2 rounded-lg transition"
          >
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
}
