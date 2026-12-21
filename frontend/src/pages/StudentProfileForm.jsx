import { useState, useEffect } from "react";
import axios from "axios";

export default function StudentProfileForm() {
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    address: "",
    aadhar_number: "",
    bank_account: "",
    cgpa: "",
    ai_lab_score: "",
    department: "CSE",
    arrears: 0,
  });

  const [isEdit, setIsEdit] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [viewProfile, setViewProfile] = useState(null);

  const token = localStorage.getItem("token");

  const fetchProfile = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/student/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setViewProfile(res.data.profile);
      setForm(res.data.profile);
      setIsEdit(true);
    } catch (err) {
      setIsEdit(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      let res;
      if (isEdit) {
        // Edit existing profile
        res = await axios.put(
          "http://localhost:5000/api/student/profile",
          form,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } else {
        // Create new profile
        res = await axios.post(
          "http://localhost:5000/api/student/profile",
          form,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      }

      setSuccess(res.data.message);
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
          {isEdit ? "Edit Student Profile" : "Create Student Profile"}
        </h1>
        <p className="text-center text-gray-500 mb-2 text-sm">
          🔒 Sensitive data is encrypted before storing
        </p>

        <button
          onClick={() => (window.location.href = "/student-dashboard")}
          className="mb-4 text-blue-600 text-sm hover:underline"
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

        <form onSubmit={handleSubmit} className="space-y-3">
          {[
            { label: "Full Name", name: "full_name", sensitive: false },
            { label: "Phone Number 🔒", name: "phone", sensitive: true },
            { label: "Address 🔒", name: "address", sensitive: true },
            {
              label: "Aadhar Number 🔒",
              name: "aadhar_number",
              sensitive: true,
            },
            { label: "Bank Account 🔒", name: "bank_account", sensitive: true },
            { label: "CGPA 🔒", name: "cgpa", sensitive: true },
            { label: "AI Lab Score (%) 🔒", name: "ai_lab_score", sensitive: true },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}
                {field.sensitive && (
                  <span className="text-xs text-green-600 ml-2">
                    (Encrypted)
                  </span>
                )}
              </label>
              <input
                type="text"
                name={field.name}
                value={form[field.name] || ""}
                onChange={handleChange}
                placeholder={`Enter ${field.label.replace(" 🔒", "")}`}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          ))}

          {/* Department Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="CSE">CSE (Computer Science)</option>
              <option value="ECE">ECE (Electronics & Communication)</option>
              <option value="ME">ME (Mechanical Engineering)</option>
            </select>
          </div>

          {/* Arrears Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Number of Arrears (Backlogs)
            </label>
            <input
              type="number"
              name="arrears"
              min="0"
              value={form.arrears}
              onChange={handleChange}
              placeholder="Enter number of arrears"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {form.arrears === 1 && (
              <p className="text-xs text-green-600 mt-1">
                ✓ Eligible for companies requiring exactly 1 arrear
              </p>
            )}
            {form.arrears !== 1 && form.arrears > 0 && (
              <p className="text-xs text-orange-600 mt-1">
                ⚠ Not eligible for companies requiring exactly 1 arrear
              </p>
            )}
            {form.arrears === 0 && (
              <p className="text-xs text-blue-600 mt-1">
                ℹ No arrears - eligible for multiple opportunities
              </p>
            )}
          </div>

          {/* Placement Eligibility Status (Read-only) */}
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
              Placement Eligibility Status
            </label>
            <div className="flex items-center">
              {form.is_placement_eligible ? (
                <span className="text-green-600 font-bold flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span> Approved for Placement
                </span>
              ) : (
                <span className="text-orange-500 font-bold flex items-center">
                  <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span> Pending Approval
                </span>
              )}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">
              * Status is managed by the Training & Placement (TNP) office.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? "Saving..." : isEdit ? "Update Profile" : "Save Profile"}
          </button>
        </form>

        {/* View Profile */}
        {viewProfile && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
            <h3 className="font-bold text-gray-700 mb-3">
              🔓 Current Profile (Decrypted):
            </h3>
            {Object.entries(viewProfile).map(
              ([key, value]) =>
                !["_id", "user_id", "__v"].includes(key) && (
                  <div
                    key={key}
                    className="flex justify-between text-sm py-1 border-b"
                  >
                    <span className="text-gray-500 capitalize">
                      {key.replace(/_/g, " ")}:
                    </span>
                    <span className="text-gray-800 font-medium">
                      {value?.toString()}
                    </span>
                  </div>
                ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}
