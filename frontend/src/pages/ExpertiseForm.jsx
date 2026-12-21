import { useState, useEffect } from "react";
import axios from "axios";

const PROFICIENCY_LEVELS = [
  {
    level: "Beginner",
    color: "bg-green-100 text-green-700",
    desc: "Basic knowledge",
  },
  {
    level: "Intermediate",
    color: "bg-yellow-100 text-yellow-700",
    desc: "Working knowledge",
  },
  {
    level: "Advanced",
    color: "bg-orange-100 text-orange-700",
    desc: "Deep knowledge",
  },
  { level: "Expert", color: "bg-red-100 text-red-700", desc: "Industry level" },
];

export default function ExpertiseForm() {
  const [categories, setCategories] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=select skills, 2=set proficiency
  const [uploadingCert, setUploadingCert] = useState({}); // { skillId: true/false }

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCategoriesWithSkills();
    fetchExistingProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCategoriesWithSkills = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/expertise/categories-with-skills",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      console.log("Categories fetched:", res.data.data);
      setCategories(res.data.data);
      if (res.data.data.length > 0) {
        setActiveCategory(res.data.data[0]);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      setError("Failed to load skills. Please seed taxonomy first!");
    }
  };

  const seedTaxonomy = async () => {
    try {
      setLoading(true);
      const res = await axios.post(
        "http://localhost:5000/api/expertise/seed-taxonomy",
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setSuccess(res.data.message);
      setError("");
      // Reload categories after seeding
      setTimeout(() => {
        fetchCategoriesWithSkills();
      }, 1000);
    } catch (err) {
      console.error("Seeding error:", err);
      setError(err.response?.data?.message || "Failed to seed data!");
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingProfile = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/expertise/my-profile",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.data.profile && res.data.profile.skills) {
        console.log("Existing profile loaded:", res.data.profile.skills);
        setSelectedSkills(res.data.profile.skills);
      }
    } catch (err) {
      // No profile yet - this is normal for first time
      console.log("No existing profile (first time):", err.message);
      setSelectedSkills([]); // Ensure empty array
    }
  };

  // Check if skill is selected - convert to strings for reliable comparison
  const isSkillSelected = (skillId) => {
    const skillIdStr = String(skillId);
    console.log(
      "Checking skill:",
      skillIdStr,
      "in:",
      selectedSkills.map((s) => String(s.skill_id)),
    );
    return selectedSkills.some((s) => String(s.skill_id) === skillIdStr);
  };

  // Toggle skill selection
  const handleSkillToggle = (skill, categoryName) => {
    const skillIdStr = String(skill._id);
    console.log("🔄 Toggling skill:", skillIdStr, skill.name);

    setSelectedSkills((prevSkills) => {
      const exists = prevSkills.find((s) => String(s.skill_id) === skillIdStr);

      console.log(
        "✓ Exists?",
        !!exists,
        "Previous selected:",
        prevSkills.length,
      );

      let newSkills;
      if (exists) {
        // Remove skill
        console.log("❌ Removing skill");
        newSkills = prevSkills.filter((s) => String(s.skill_id) !== skillIdStr);
      } else {
        // Add skill with default proficiency
        console.log("✅ Adding skill");
        newSkills = [
          ...prevSkills,
          {
            skill_id: skillIdStr,
            skill_name: skill.name,
            category_name: categoryName,
            proficiency_level: "Beginner",
            years_of_experience: 0,
            is_certified: false,
          },
        ];
      }

      console.log("📊 New selected skills count:", newSkills.length);
      return newSkills;
    });
  };

  // Update proficiency level
  const handleProficiencyChange = (skillId, level) => {
    const skillIdStr = String(skillId);
    setSelectedSkills(
      selectedSkills.map((s) =>
        String(s.skill_id) === skillIdStr
          ? { ...s, proficiency_level: level }
          : s,
      ),
    );
  };

  // Update years of experience
  const handleYearsChange = (skillId, years) => {
    const skillIdStr = String(skillId);
    setSelectedSkills(
      selectedSkills.map((s) =>
        String(s.skill_id) === skillIdStr
          ? { ...s, years_of_experience: parseInt(years) || 0 }
          : s,
      ),
    );
  };

  // Toggle certified — clears existing cert data when turned off
  const handleCertifiedToggle = (skillId) => {
    const skillIdStr = String(skillId);
    setSelectedSkills(
      selectedSkills.map((s) =>
        String(s.skill_id) === skillIdStr
          ? {
              ...s,
              is_certified: !s.is_certified,
              // Clear cert proof if unchecking
              ...(s.is_certified
                ? { certificate_file_name: undefined, certificate_file_path: undefined }
                : {}),
            }
          : s,
      ),
    );
  };

  // Upload certificate proof for a skill
  const handleCertificateUpload = async (skillId, file) => {
    if (!file) return;
    const skillIdStr = String(skillId);

    setUploadingCert((prev) => ({ ...prev, [skillIdStr]: true }));
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post(
        "http://localhost:5000/api/files/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      const { file_name, file_path, original_name } = res.data.file;

      // Store certificate info on the skill
      setSelectedSkills((prev) =>
        prev.map((s) =>
          String(s.skill_id) === skillIdStr
            ? {
                ...s,
                certificate_file_name: file_name || original_name,
                certificate_file_path: file_path,
              }
            : s,
        ),
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Certificate upload failed. Only JPG, PNG, PDF, DOC, DOCX (max 5MB).",
      );
    } finally {
      setUploadingCert((prev) => ({ ...prev, [skillIdStr]: false }));
    }
  };

  // Submit form — validate that certified skills have proof uploaded
  const handleSubmit = async () => {
    if (selectedSkills.length === 0) {
      setError("Please select at least one skill!");
      return;
    }

    // Check all certified skills have a certificate uploaded
    const missingCert = selectedSkills.filter(
      (s) => s.is_certified && !s.certificate_file_path,
    );
    if (missingCert.length > 0) {
      setError(
        `Please upload certificate proof for: ${missingCert.map((s) => s.skill_name).join(", ")}`,
      );
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/expertise/save",
        { skills: selectedSkills },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setSuccess(res.data.message);
      setTimeout(() => {
        window.history.back();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            🎯 Technical Expertise Form
          </h1>
          <p className="text-center text-gray-500 mb-2 text-sm">
            Map your skills across domains
          </p>

          {/* Progress */}
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div
              className={`flex items-center space-x-1 ${step === 1 ? "text-blue-600 font-bold" : "text-gray-400"}`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 1 ? "bg-blue-600 text-white" : "bg-gray-200"}`}
              >
                1
              </span>
              <span className="text-sm">Select Skills</span>
            </div>
            <div className="w-8 h-0.5 bg-gray-200"></div>
            <div
              className={`flex items-center space-x-1 ${step === 2 ? "text-blue-600 font-bold" : "text-gray-400"}`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 2 ? "bg-blue-600 text-white" : "bg-gray-200"}`}
              >
                2
              </span>
              <span className="text-sm">Set Proficiency</span>
            </div>
          </div>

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

          {/* Seed Data Button - Show when no categories */}
          {categories.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 mb-4 text-sm">
              <p className="text-yellow-800 mb-3">
                📌 No skills found in database. Please seed the taxonomy first:
              </p>
              <button
                onClick={seedTaxonomy}
                disabled={loading}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50"
              >
                {loading ? "Seeding..." : "🌱 Seed Categories & Skills"}
              </button>
              <p className="text-xs text-yellow-700 mt-2">
                This will create sample categories and skills in the database.
              </p>
            </div>
          )}

          {/* DEBUG SECTION - Remove after fixing */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-4 text-xs">
            <p className="font-bold text-purple-700 mb-2">DEBUG INFO:</p>
            <p>Categories loaded: {categories.length}</p>
            <p>Selected skills: {selectedSkills.length}</p>
            {activeCategory && (
              <p>
                Active category skills: {activeCategory.skills?.length || 0}
              </p>
            )}
            {selectedSkills.length > 0 && (
              <div className="mt-2">
                <p className="font-bold">Selected skill IDs:</p>
                {selectedSkills.map((s) => (
                  <p key={s.skill_id}>
                    {s.skill_name}: {String(s.skill_id)}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* STEP 1: Select Skills */}
          {step === 1 && (
            <div>
              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2 mb-4">
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                      activeCategory?._id === cat._id
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {cat.icon} {cat.name}
                  </button>
                ))}
              </div>

              {/* Skills Grid */}
              {activeCategory && (
                <div>
                  <h3 className="font-bold text-gray-700 mb-3">
                    {activeCategory.icon} {activeCategory.name} Skills
                  </h3>
                  {activeCategory.skills && activeCategory.skills.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {activeCategory.skills.map((skill) => (
                        <button
                          key={skill._id}
                          type="button"
                          onClick={() =>
                            handleSkillToggle(skill, activeCategory.name)
                          }
                          className={`p-3 rounded-lg border-2 text-sm font-medium transition ${
                            isSkillSelected(skill._id)
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-200 bg-white text-gray-600 hover:border-blue-300"
                          }`}
                        >
                          {isSkillSelected(skill._id) ? "✅" : "+"} {skill.name}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm p-3 bg-gray-100 rounded-lg">
                      No skills available in this category. Please seed the
                      database first.
                    </p>
                  )}
                </div>
              )}

              {/* Selected Skills Count */}
              <div className="bg-blue-50 p-3 rounded-lg mb-4">
                <p className="text-sm text-blue-700 font-medium">
                  ✅ Selected Skills: {selectedSkills.length}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedSkills.map((s) => (
                    <span
                      key={s.skill_id}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full"
                    >
                      {s.skill_name}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={selectedSkills.length === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50"
              >
                Next → Set Proficiency Levels
              </button>
            </div>
          )}

          {/* STEP 2: Set Proficiency */}
          {step === 2 && (
            <div>
              <h3 className="font-bold text-gray-700 mb-4">
                Set Proficiency for Each Skill:
              </h3>

              <div className="space-y-4">
                {selectedSkills.map((skill) => (
                  <div
                    key={skill.skill_id}
                    className="border rounded-lg p-4 bg-gray-50"
                  >
                    {/* Skill Name */}
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {skill.skill_name}
                        </p>
                        <p className="text-xs text-blue-600">
                          {skill.category_name}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setSelectedSkills(
                            selectedSkills.filter(
                              (s) => s.skill_id !== skill.skill_id,
                            ),
                          )
                        }
                        className="text-red-400 hover:text-red-600 text-xs"
                      >
                        Remove
                      </button>
                    </div>

                    {/* Proficiency Levels */}
                    <p className="text-xs text-gray-500 mb-2">
                      Proficiency Level:
                    </p>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {PROFICIENCY_LEVELS.map((p) => (
                        <button
                          key={p.level}
                          onClick={() =>
                            handleProficiencyChange(skill.skill_id, p.level)
                          }
                          className={`p-2 rounded-lg text-xs font-medium transition ${
                            skill.proficiency_level === p.level
                              ? p.color + " border-2 border-current"
                              : "bg-white border border-gray-200 text-gray-500"
                          }`}
                        >
                          {p.level}
                        </button>
                      ))}
                    </div>

                    {/* Years of Experience */}
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">
                          Years of Experience:
                        </p>
                        <input
                          type="number"
                          min="0"
                          max="20"
                          value={skill.years_of_experience}
                          onChange={(e) =>
                            handleYearsChange(skill.skill_id, e.target.value)
                          }
                          className="w-full border rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>

                      {/* Certified Toggle */}
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Certified?</p>
                        <button
                          onClick={() => handleCertifiedToggle(skill.skill_id)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition border ${
                            skill.is_certified
                              ? "bg-emerald-500 text-white border-emerald-600 shadow-inner"
                              : "bg-gray-100 text-gray-600 border-gray-300 hover:bg-yellow-50 hover:border-yellow-400 hover:text-yellow-700"
                          }`}
                        >
                          {skill.is_certified ? "🏅 Certified" : "Certified?"}
                        </button>
                      </div>
                    </div>

                    {/* Certificate Proof Upload — only shown when is_certified is true */}
                    {skill.is_certified && (
                      <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                        <p className="text-xs font-bold text-yellow-800 mb-2">
                          📎 Upload Certificate Proof
                          <span className="text-red-500 ml-1">*Required</span>
                        </p>
                        <p className="text-[11px] text-yellow-700 mb-3">
                          Attach your official certificate (JPG, PNG, PDF, DOC — max 5MB). You must upload proof before proceeding.
                        </p>

                        {skill.certificate_file_path ? (
                          // Already uploaded
                          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-600 text-lg">✅</span>
                              <div>
                                <p className="text-xs font-bold text-emerald-700">Certificate Uploaded</p>
                                <p className="text-[10px] text-emerald-600 truncate max-w-[180px]">
                                  {skill.certificate_file_name}
                                </p>
                              </div>
                            </div>
                            <label className="text-xs text-blue-600 underline cursor-pointer font-medium hover:text-blue-800">
                              Replace
                              <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                                className="hidden"
                                onChange={(e) =>
                                  handleCertificateUpload(skill.skill_id, e.target.files[0])
                                }
                              />
                            </label>
                          </div>
                        ) : (
                          // Not yet uploaded
                          <label
                            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-5 cursor-pointer transition ${
                              uploadingCert[String(skill.skill_id)]
                                ? "border-blue-300 bg-blue-50 animate-pulse"
                                : "border-yellow-300 hover:border-yellow-500 hover:bg-yellow-100"
                            }`}
                          >
                            {uploadingCert[String(skill.skill_id)] ? (
                              <>
                                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                                <span className="text-xs text-blue-600 font-bold">Uploading...</span>
                              </>
                            ) : (
                              <>
                                <span className="text-3xl mb-2">📤</span>
                                <span className="text-xs font-bold text-yellow-700">Click to upload certificate</span>
                                <span className="text-[10px] text-gray-400 mt-1">JPG, PNG, PDF, DOC — max 5MB</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                              className="hidden"
                              onChange={(e) =>
                                handleCertificateUpload(skill.skill_id, e.target.files[0])
                              }
                            />
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Buttons */}
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 rounded-lg transition"
                >
                  ← Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
                >
                  {loading ? "Saving..." : "💾 Save Expertise Profile"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
