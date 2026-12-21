import { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function ResumeBuilder() {
  const [profile, setProfile] = useState(null);
  const [expertise, setExpertise] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);
  const resumeRef = useRef(null);
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [profileRes, expertiseRes, badgesRes] = await Promise.allSettled([
          axios.get("http://localhost:5000/api/student/profile", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/expertise/my-profile", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/badges/my-badges", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (profileRes.status === "fulfilled") {
          const p = profileRes.value.data.profile;
          setProfile(typeof p.getDecrypted === "function" ? p.getDecrypted() : p);
        }
        if (expertiseRes.status === "fulfilled") {
          setExpertise(expertiseRes.value.data.profile);
        }
        if (badgesRes.status === "fulfilled") {
          setBadges(badgesRes.value.data.badges || []);
        }
      } catch (err) {
        console.error("Resume fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [token]);

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => {
      window.print();
      setPrinting(false);
    }, 300);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500">Building your resume...</p>
        </div>
      </div>
    );
  }

  const proficiencyLabel = { 1: "Beginner", 2: "Elementary", 3: "Intermediate", 4: "Advanced", 5: "Expert" };

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .resume-page {
            box-shadow: none !important;
            margin: 0 !important;
            max-width: 100% !important;
            border-radius: 0 !important;
          }
        }
        @page { margin: 1cm; size: A4; }
      `}</style>

      {/* Control Bar */}
      <div className="no-print bg-gray-800 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.history.back()}
            className="text-sm text-gray-400 hover:text-white transition"
          >
            ← Back
          </button>
          <span className="text-gray-600">|</span>
          <h1 className="font-bold text-lg">📄 Resume Builder</h1>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            disabled={printing}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow-lg disabled:opacity-60"
          >
            {printing ? "Preparing..." : "⬇️ Download / Print PDF"}
          </button>
        </div>
      </div>

      {/* Resume Preview Background */}
      <div className="bg-gray-200 min-h-screen py-8 px-4 no-print-bg">
        {/* Resume Page */}
        <div
          ref={resumeRef}
          className="resume-page bg-white max-w-[800px] mx-auto shadow-2xl rounded-xl overflow-hidden"
          style={{ fontFamily: "'Segoe UI', Arial, sans-serif" }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white px-10 py-8">
            <h1 className="text-3xl font-black tracking-tight">
              {profile?.full_name || user?.full_name || "Your Name"}
            </h1>
            <p className="text-blue-200 mt-1 text-sm font-medium">
              {profile?.department ? `${profile.department} Engineer` : "Engineering Student"}
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-sm text-blue-100">
              {user?.email && <span>✉️ {user.email}</span>}
              {profile?.phone && <span>📞 {profile.phone}</span>}
              {profile?.address && <span>📍 {profile.address}</span>}
            </div>
          </div>

          <div className="px-10 py-8 grid grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="col-span-1 space-y-6">
              {/* Academic Info */}
              <section>
                <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                  Academic
                </h2>
                <div className="space-y-2 text-sm text-gray-700">
                  {profile?.department && (
                    <div><span className="font-semibold text-gray-900">Department:</span><br />{profile.department}</div>
                  )}
                  {profile?.cgpa && (
                    <div><span className="font-semibold text-gray-900">CGPA:</span> {profile.cgpa}</div>
                  )}
                  {profile?.arrears !== undefined && (
                    <div><span className="font-semibold text-gray-900">Arrears:</span> {profile.arrears}</div>
                  )}
                  <div>
                    <span className="font-semibold text-gray-900">Placement Eligible:</span>{" "}
                    <span className={profile?.is_placement_eligible ? "text-green-600 font-bold" : "text-red-500 font-bold"}>
                      {profile?.is_placement_eligible ? "Yes ✅" : "No ❌"}
                    </span>
                  </div>
                </div>
              </section>

              {/* Skills Summary */}
              {expertise?.skills && expertise.skills.length > 0 && (
                <section>
                  <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                    Skills
                  </h2>
                  <div className="space-y-2">
                    {expertise.skills.slice(0, 10).map((s) => (
                      <div key={s.skill_id || s.skill_name}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-gray-800 truncate">{s.skill_name}</span>
                          <span className="text-gray-500 text-[10px]">{proficiencyLabel[s.proficiency_level] || ""}</span>
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full">
                          <div
                            className="h-1.5 bg-blue-600 rounded-full"
                            style={{ width: `${((s.proficiency_level || 1) / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Badges */}
              {badges.length > 0 && (
                <section>
                  <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                    Achievements
                  </h2>
                  <div className="space-y-1">
                    {badges.slice(0, 6).map((b) => (
                      <div key={b._id} className="text-xs text-gray-700 flex items-center gap-2">
                        <span className="text-base">{b.icon || "🏅"}</span>
                        <span>{b.name || b.badge_name}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Column */}
            <div className="col-span-2 space-y-6">
              {/* Objective */}
              <section>
                <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                  Career Objective
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">
                  A motivated {profile?.department || "engineering"} student with a strong
                  foundation in technical skills and a passion for innovation. Seeking a challenging
                  role that leverages my expertise in {expertise?.skills?.slice(0,3).map(s=>s.skill_name).join(", ") || "software development"}
                  {" "}to contribute effectively to a dynamic organization.
                </p>
              </section>

              {/* Technical Expertise */}
              {expertise?.skills && expertise.skills.length > 0 && (
                <section>
                  <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                    Technical Expertise
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {expertise.skills.map((s) => (
                      <div
                        key={s.skill_id || s.skill_name}
                        className="flex items-center gap-2 text-sm"
                      >
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        <span className="text-gray-700">
                          {s.skill_name}
                          {s.is_certified && (
                            <span className="ml-1 text-[10px] bg-green-100 text-green-700 px-1 rounded font-bold">
                              Certified
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-gray-400 ml-auto">
                          {proficiencyLabel[s.proficiency_level]}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Experience */}
              {expertise?.skills?.some(s => s.years_of_experience > 0) && (
                <section>
                  <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                    Experience Highlights
                  </h2>
                  <div className="space-y-2">
                    {expertise.skills
                      .filter(s => s.years_of_experience > 0)
                      .slice(0, 4)
                      .map((s) => (
                        <div key={s.skill_id} className="text-sm">
                          <span className="font-semibold text-gray-800">{s.skill_name}</span>
                          <span className="text-gray-500"> — {s.years_of_experience} year{s.years_of_experience > 1 ? "s" : ""} of experience</span>
                          {s.mode && <span className="text-gray-400 italic"> ({s.mode})</span>}
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {/* Certifications */}
              {expertise?.skills?.some(s => s.is_certified) && (
                <section>
                  <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                    Certifications
                  </h2>
                  <div className="space-y-1">
                    {expertise.skills
                      .filter(s => s.is_certified)
                      .map((s) => (
                        <div key={s.skill_id} className="flex items-center gap-2 text-sm text-gray-700">
                          <span className="text-green-600">✅</span>
                          <span>Certified in <strong>{s.skill_name}</strong></span>
                          {s.certificate_file_name && (
                            <span className="text-[10px] text-gray-400">[Proof attached]</span>
                          )}
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {/* Achievements */}
              {badges.length > 0 && (
                <section>
                  <h2 className="text-xs font-black tracking-widest text-blue-700 uppercase border-b-2 border-blue-700 pb-1 mb-3">
                    Awards & Badges
                  </h2>
                  <div className="grid grid-cols-2 gap-1">
                    {badges.map((b) => (
                      <div key={b._id} className="flex items-center gap-2 text-sm text-gray-700">
                        <span>{b.icon || "🏅"}</span>
                        <span>{b.name || b.badge_name}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t border-gray-200 px-10 py-4 text-center text-xs text-gray-400">
            Generated by PlacePro Placement Management Platform · {new Date().toLocaleDateString()}
          </div>
        </div>
      </div>
    </>
  );
}
