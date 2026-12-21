import { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function RecruiterProfileForm() {
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    company: "",
    position: "",
    experience: "",
    skills: [],
  });

  const [isEdit, setIsEdit] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [viewProfile, setViewProfile] = useState(null);

  const token = localStorage.getItem("token");

  const [availableSkills, setAvailableSkills] = useState([]);

  const fetchSkills = useCallback(async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/expertise/categories-with-skills",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      // Flatten all skills from all categories
      const allSkills = res.data.data.flatMap((cat) =>
        cat.skills.map((s) => s.name),
      );
      // Remove duplicates just in case
      const uniqueSkills = [...new Set(allSkills)].sort();
      setAvailableSkills(uniqueSkills);
    } catch (err) {
      console.error("Failed to fetch skills:", err);
      // Fallback if fetch fails
      setAvailableSkills(["Big Data Analytics", "IoT", "Cloud Computing"]);
    }
  }, [token]);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/recruiter/profile",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const profileData = res.data.profile;
      setViewProfile(profileData);
      setForm({
        full_name: profileData.full_name || "",
        phone: profileData.phone || "",
        company: profileData.company || "",
        position: profileData.position || "",
        experience: profileData.experience || "",
        skills: profileData.skills || [],
      });
      setIsEdit(true);
    } catch (err) {
      setIsEdit(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchSkills();
      fetchProfile();
    }
  }, [token, fetchSkills, fetchProfile]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSkillToggle = (skill) => {
    setForm((prevForm) => {
      const newSkills = prevForm.skills.includes(skill)
        ? prevForm.skills.filter((s) => s !== skill)
        : [...prevForm.skills, skill];
      return { ...prevForm, skills: newSkills };
    });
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
          "http://localhost:5000/api/recruiter/profile",
          form,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } else {
        res = await axios.post(
          "http://localhost:5000/api/recruiter/profile",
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
          {isEdit ? "Edit Recruiter Profile" : "Create Recruiter Profile"}
        </h1>
        <p className="text-center text-gray-500 mb-2 text-sm">
          Secwa Placement Management Platform
        </p>

        <button
          onClick={() => (window.location.href = "/recruiter-dashboard")}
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
            { label: "Full Name", name: "full_name" },
            { label: "Phone Number", name: "phone" },
            { label: "Company", name: "company" },
            { label: "Position", name: "position" },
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
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Skills for Hiring
            </label>
            <div className="relative mb-2">
              <input
                type="text"
                placeholder="Search skills..."
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-xs focus:ring-1 focus:ring-blue-400 focus:outline-none"
                onChange={(e) => {
                  const term = e.target.value.toLowerCase();
                  const elements = document.querySelectorAll(".skill-item");
                  elements.forEach((el) => {
                    const text = el.textContent.toLowerCase();
                    el.style.display = text.includes(term) ? "flex" : "none";
                  });
                }}
              />
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
              {availableSkills.map((skill) => (
                <div
                  key={skill}
                  className="skill-item flex items-center hover:bg-blue-50 p-1 rounded transition"
                >
                  <input
                    type="checkbox"
                    id={skill}
                    checked={form.skills.includes(skill)}
                    onChange={() => handleSkillToggle(skill)}
                    className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                  />
                  <label
                    htmlFor={skill}
                    className="ml-2 text-sm text-gray-700 cursor-pointer flex-1"
                  >
                    {skill}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Selected: {form.skills.length} skills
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

        {viewProfile && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
            <h3 className="font-bold text-gray-700 mb-3">
              👔 Current Profile:
            </h3>
            {Object.entries(viewProfile).map(
              ([key, value]) =>
                !["_id", "user_id", "__v", "hired_students"].includes(key) && (
                  <div
                    key={key}
                    className="flex justify-between text-sm py-1 border-b"
                  >
                    <span className="text-gray-500 capitalize">
                      {key === "skills"
                        ? "Target Skills"
                        : key.replace(/_/g, " ")}
                      :
                    </span>
                    <span className="text-gray-800 font-medium">
                      {Array.isArray(value)
                        ? value.length > 0
                          ? value.join(", ")
                          : "None"
                        : value?.toString()}
                    </span>
                  </div>
                ),
            )}
            {viewProfile.hired_students &&
              viewProfile.hired_students.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-bold text-gray-700 mb-2">
                    Hired Students ({viewProfile.hired_students.length}):
                  </h4>
                  <div className="space-y-2">
                    {viewProfile.hired_students.map((student, idx) => (
                      <div
                        key={idx}
                        className="text-sm bg-white p-2 rounded border-l-4 border-green-500"
                      >
                        <p className="font-medium text-gray-800">
                          {student.student_name}
                        </p>
                        <p className="text-gray-600">{student.student_email}</p>
                        {student.hired_skills.length > 0 && (
                          <p className="text-xs text-gray-500">
                            Skills: {student.hired_skills.join(", ")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </div>
    </div>
  );
}
