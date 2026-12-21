import { useState, useEffect } from "react";
import axios from "axios";

export default function FacultyProfileForm() {
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    department: "",
    subjects_teaching: "",
    experience: "",
  });

  const [isEdit, setIsEdit] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [viewProfile, setViewProfile] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/faculty/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setViewProfile(res.data.profile);
      setForm(res.data.profile);
      setIsEdit(true);
    } catch (err) {
      setIsEdit(false);
    }
  };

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
        res = await axios.put(
          "http://localhost:5000/api/faculty/profile",
          form,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } else {
        res = await axios.post(
          "http://localhost:5000/api/faculty/profile",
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
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-green-700 text-center mb-1">
          {isEdit ? "Edit Faculty Profile" : "Create Faculty Profile"}
        </h1>
        <p className="text-center text-gray-500 mb-2 text-sm">
          Secwa Placement Management Platform
        </p>

        <button
          onClick={() => (window.location.href = "/faculty-dashboard")}
          className="mb-4 text-green-600 text-sm hover:underline"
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
            { label: "Full Name", name: "full_name" },
            { label: "Phone Number", name: "phone" },
            { label: "Department", name: "department" },
            { label: "Subjects Teaching", name: "subjects_teaching" },
            { label: "Experience (years)", name: "experience" },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}
              </label>
              <input
                type="text"
                name={field.name}
                value={form[field.name] || ""}
                onChange={handleChange}
                placeholder={`Enter ${field.label}`}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? "Saving..." : isEdit ? "Update Profile" : "Save Profile"}
          </button>
        </form>

        {viewProfile && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
            <h3 className="font-bold text-gray-700 mb-3">
              👨‍🏫 Current Profile:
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

