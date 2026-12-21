export default function FacultyDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-green-700 mb-2">
          Faculty Dashboard
        </h1>
        <p className="text-gray-500 mb-4">
          Secwa Placement Management Platform
        </p>
        <p className="text-lg font-medium text-gray-700">
          Welcome, <span className="text-green-600">{user?.full_name}</span>!
        </p>
        <p className="text-sm text-gray-500 mb-6">Role: {user?.role}</p>

        <div className="space-y-3">
          <button
            onClick={() => (window.location.href = "/faculty-profile")}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition"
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
            onClick={() => (window.location.href = "/login-history")}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🔐 Login History
          </button>
          <button
            onClick={() => (window.location.href = "/modification-history")}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-lg transition"
          >
            ✏️ Data Modification History
          </button>
          <button
            onClick={() => (window.location.href = "/job-roles")}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
          >
            💼 Job Role Requirements
          </button>
          <button
            onClick={() => (window.location.href = "/skill-map")}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2 rounded-lg transition"
          >
            🗺️ My Skill Map
          </button>
          <button
            onClick={() => (window.location.href = "/proficiency-standards")}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg transition"
          >
            📊 Proficiency Standards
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
