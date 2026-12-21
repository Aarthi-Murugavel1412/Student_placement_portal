import { useState, useEffect } from "react";
import axios from "axios";

const IMPORTANCE_COLORS = {
  "Must Have": "bg-red-100 text-red-700",
  "Good to Have": "bg-yellow-100 text-yellow-700",
  Optional: "bg-green-100 text-green-700",
};

const PROFICIENCY_COLORS = {
  Beginner: "bg-green-100 text-green-700",
  Intermediate: "bg-yellow-100 text-yellow-700",
  Advanced: "bg-orange-100 text-orange-700",
  Expert: "bg-red-100 text-red-700",
};

export default function JobRoleManagement() {
  const [jobRoles, setJobRoles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [form, setForm] = useState({
    role_title: "",
    industry: "",
    experience_level: "Entry",
    description: "",
    average_salary: "",
    top_companies: "",
    required_skills: [],
  });

  const [newSkill, setNewSkill] = useState({
    skill_name: "",
    category_name: "",
    required_proficiency: "Intermediate",
    importance: "Must Have",
    weightage: 10,
  });

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchJobRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchJobRoles = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/jobroles/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobRoles(res.data.jobRoles);
      if (res.data.jobRoles.length > 0) {
        setSelected(res.data.jobRoles[0]);
      }
    } catch (err) {
      setError("Failed to fetch job roles!");
    }
  };

  const handleSeed = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/jobroles/seed",
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSuccess(res.data.message);
      fetchJobRoles();
    } catch (err) {
      setError(err.response?.data?.message || "Seed failed!");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.skill_name) return;
    setForm({
      ...form,
      required_skills: [...form.required_skills, { ...newSkill }],
    });
    setNewSkill({
      skill_name: "",
      category_name: "",
      required_proficiency: "Intermediate",
      importance: "Must Have",
      weightage: 10,
    });
  };

  const handleRemoveSkill = (index) => {
    setForm({
      ...form,
      required_skills: form.required_skills.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const payload = {
        ...form,
        top_companies: form.top_companies
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
      };

      const res = await axios.post(
        "http://localhost:5000/api/jobroles/create",
        payload,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setSuccess(res.data.message);
      setShowForm(false);
      setForm({
        role_title: "",
        industry: "",
        experience_level: "Entry",
        description: "",
        average_salary: "",
        top_companies: "",
        required_skills: [],
      });
      fetchJobRoles();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job role?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/jobroles/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchJobRoles();
      setSelected(null);
    } catch (err) {
      alert("Delete failed!");
    }
  };

  const filteredRoles = jobRoles.filter(
    (r) =>
      r.role_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.industry.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            💼 Job Role Requirements
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Industry technical requirement datasets
          </p>

          <button
            onClick={() => window.history.back()}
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

          {/* TNP Officer Actions */}
          {user?.role === "tnp_officer" && (
            <div className="flex space-x-3 mb-6">
              <button
                onClick={handleSeed}
                disabled={loading}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
              >
                {loading ? "Seeding..." : "🌱 Seed Default Job Roles"}
              </button>
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
              >
                {showForm ? "✕ Cancel" : "➕ Add New Role"}
              </button>
            </div>
          )}

          {/* Add New Role Form */}
          {showForm && user?.role === "tnp_officer" && (
            <form
              onSubmit={handleSubmit}
              className="border rounded-lg p-4 mb-6 bg-gray-50 space-y-3"
            >
              <h3 className="font-bold text-gray-700">➕ Add New Job Role</h3>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Role Title (e.g. Frontend Developer)"
                  value={form.role_title}
                  onChange={(e) =>
                    setForm({ ...form, role_title: e.target.value })
                  }
                  required
                  className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="text"
                  placeholder="Industry (e.g. IT, Finance)"
                  value={form.industry}
                  onChange={(e) =>
                    setForm({ ...form, industry: e.target.value })
                  }
                  required
                  className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.experience_level}
                  onChange={(e) =>
                    setForm({ ...form, experience_level: e.target.value })
                  }
                  className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                  <option value="Lead">Lead Level</option>
                </select>
                <input
                  type="text"
                  placeholder="Average Salary (e.g. 4-8 LPA)"
                  value={form.average_salary}
                  onChange={(e) =>
                    setForm({ ...form, average_salary: e.target.value })
                  }
                  className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <textarea
                placeholder="Job Description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                rows={2}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <input
                type="text"
                placeholder="Top Companies (comma separated: TCS, Infosys, Wipro)"
                value={form.top_companies}
                onChange={(e) =>
                  setForm({ ...form, top_companies: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              {/* Add Required Skills */}
              <div className="border rounded-lg p-3 bg-white">
                <p className="text-sm font-bold text-gray-700 mb-2">
                  Required Skills:
                </p>

                {/* Skills added so far */}
                {form.required_skills.map((skill, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-gray-50 p-2 rounded mb-1"
                  >
                    <span className="text-xs text-gray-700">
                      {skill.skill_name} — {skill.required_proficiency} —{" "}
                      {skill.importance}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(i)}
                      className="text-red-400 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}

                {/* Add skill row */}
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <input
                    type="text"
                    placeholder="Skill Name"
                    value={newSkill.skill_name}
                    onChange={(e) =>
                      setNewSkill({ ...newSkill, skill_name: e.target.value })
                    }
                    className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={newSkill.category_name}
                    onChange={(e) =>
                      setNewSkill({
                        ...newSkill,
                        category_name: e.target.value,
                      })
                    }
                    className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                  <select
                    value={newSkill.required_proficiency}
                    onChange={(e) =>
                      setNewSkill({
                        ...newSkill,
                        required_proficiency: e.target.value,
                      })
                    }
                    className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>Expert</option>
                  </select>
                  <select
                    value={newSkill.importance}
                    onChange={(e) =>
                      setNewSkill({ ...newSkill, importance: e.target.value })
                    }
                    className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                  >
                    <option>Must Have</option>
                    <option>Good to Have</option>
                    <option>Optional</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="mt-2 w-full bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs py-1 rounded"
                >
                  + Add Skill
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
              >
                {loading ? "Creating..." : "Create Job Role"}
              </button>
            </form>
          )}

          {/* Search */}
          <input
            type="text"
            placeholder="🔍 Search job roles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          {/* Job Roles Layout */}
          <div className="flex gap-4">
            {/* Left: Role List */}
            <div className="w-1/3">
              <h3 className="font-bold text-gray-700 mb-2 text-sm">
                Job Roles ({filteredRoles.length})
              </h3>
              <div className="space-y-1 max-h-96 overflow-y-auto">
                {filteredRoles.map((role) => (
                  <button
                    key={role._id}
                    onClick={() => setSelected(role)}
                    className={`w-full text-left p-3 rounded-lg text-sm transition ${
                      selected?._id === role._id
                        ? "bg-blue-600 text-white"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <p className="font-medium">{role.role_title}</p>
                    <p
                      className={`text-xs mt-0.5 ${
                        selected?._id === role._id
                          ? "text-blue-200"
                          : "text-gray-400"
                      }`}
                    >
                      {role.industry} | {role.experience_level}
                    </p>
                  </button>
                ))}

                {filteredRoles.length === 0 && (
                  <p className="text-center text-gray-400 text-xs py-4">
                    No job roles found!
                  </p>
                )}
              </div>
            </div>

            {/* Right: Role Details */}
            {selected && (
              <div className="flex-1">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">
                      {selected.role_title}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {selected.industry} | {selected.experience_level} | 💰{" "}
                      {selected.average_salary}
                    </p>
                  </div>
                  {user?.role === "tnp_officer" && (
                    <button
                      onClick={() => handleDelete(selected._id)}
                      className="text-red-400 hover:text-red-600 text-xs"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {selected.description && (
                  <p className="text-sm text-gray-600 mb-3">
                    {selected.description}
                  </p>
                )}

                {/* Top Companies */}
                {selected.top_companies?.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-bold text-gray-600 mb-1">
                      🏢 Top Companies:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {selected.top_companies.map((company, i) => (
                        <span
                          key={i}
                          className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full"
                        >
                          {company}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Required Skills */}
                <div>
                  <p className="text-xs font-bold text-gray-600 mb-2">
                    🎯 Required Skills:
                  </p>
                  <div className="space-y-2">
                    {selected.required_skills.map((skill, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {skill.skill_name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {skill.category_name}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${PROFICIENCY_COLORS[skill.required_proficiency]}`}
                          >
                            {skill.required_proficiency}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${IMPORTANCE_COLORS[skill.importance]}`}
                          >
                            {skill.importance}
                          </span>
                          <span className="text-xs text-gray-400">
                            {skill.weightage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Apply Button for Students */}
                {user?.role === "student" && (
                  <button
                    onClick={() =>
                      (window.location.href = `/gap-analysis?roleId=${selected._id}`)
                    }
                    className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
                  >
                    📊 Check My Gap for This Role
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
