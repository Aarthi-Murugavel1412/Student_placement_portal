import { useState, useEffect } from "react";
import axios from "axios";

export default function InviteManagement() {
  const [form, setForm] = useState({ email: "", role: "faculty" });
  const [invites, setInvites] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchInvites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInvites = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/invite/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInvites(res.data.invites);
    } catch (err) {
      console.error("Fetch invites error");
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setInviteLink("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/invite/generate",
        form,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setSuccess(res.data.message);
      setInviteLink(res.data.invite_link);
      fetchInvites();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send invite");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-purple-50 px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-purple-700 text-center mb-1">
            📨 Invite Management
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Send invite links to Faculty, Recruiters & Staff
          </p>

          <button
            onClick={() => window.history.back()}
            className="mb-4 text-purple-600 text-sm hover:underline"
          >
            ← Back to Dashboard
          </button>

          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">
              ❌ {error}
            </div>
          )}

          {success && (
            <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4 text-sm">
              ✅ {success}
            </div>
          )}

          {/* Show invite link for testing */}
          {inviteLink && (
            <div className="bg-yellow-50 border border-yellow-300 p-3 rounded-lg mb-4">
              <p className="text-xs font-bold text-yellow-700 mb-1">
                🔗 Invite Link (for testing):
              </p>
              <p className="text-xs text-gray-600 break-all">{inviteLink}</p>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(inviteLink);
                }}
                className="mt-2 text-xs bg-yellow-400 px-3 py-1 rounded-lg"
              >
                Copy Link
              </button>
            </div>
          )}

          {/* Send Invite Form */}
          <form onSubmit={handleSendInvite} className="space-y-4 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter staff email"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              >
                <option value="faculty">Faculty</option>
                <option value="tnp_officer">TNP Officer</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
            >
              {loading ? "Sending..." : "📨 Send Invite"}
            </button>
          </form>

          {/* Invite History */}
          <h3 className="font-bold text-gray-700 mb-3">📋 Invite History:</h3>
          <div className="space-y-2">
            {invites.map((invite) => (
              <div
                key={invite._id}
                className="border rounded-lg p-3 bg-gray-50"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      📧 {invite.email}
                    </p>
                    <p className="text-xs text-gray-500">
                      Role: {invite.role} | Expires:{" "}
                      {new Date(invite.expires_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-bold ${
                      invite.is_used
                        ? "bg-green-100 text-green-700"
                        : new Date() > new Date(invite.expires_at)
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {invite.is_used
                      ? "✅ Used"
                      : new Date() > new Date(invite.expires_at)
                        ? "❌ Expired"
                        : "⏳ Pending"}
                  </span>
                </div>
              </div>
            ))}

            {invites.length === 0 && (
              <p className="text-center text-gray-400 text-sm">
                No invites sent yet!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
