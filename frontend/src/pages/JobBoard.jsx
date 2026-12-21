import { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function JobBoard() {
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("all-jobs"); // "all-jobs" or "my-applications"
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [studentProfile, setStudentProfile] = useState(null);

  const token = localStorage.getItem("token");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Get all open jobs
      const jobsRes = await axios.get("http://localhost:5000/api/jobs/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(jobsRes.data.jobs || []);

      // Get student's applications
      const appsRes = await axios.get("http://localhost:5000/api/jobs/student/applications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyApplications(appsRes.data.applications || []);

      // Get student's profile details
      try {
        const profileRes = await axios.get("http://localhost:5000/api/student/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStudentProfile(profileRes.data.profile || null);
      } catch (err) {
        console.warn("Student profile not found or failed to load:", err);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load placement data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token, fetchData]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;

    setApplying(true);
    setError("");
    setSuccess("");

    try {
      const res = await axios.post(
        `http://localhost:5000/api/jobs/${selectedJob._id}/apply`,
        { cover_letter: coverLetter },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess(res.data.message || "Applied successfully!");
      setCoverLetter("");
      setSelectedJob(null);
      fetchData(); // Reload both lists
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit application");
    } finally {
      setApplying(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Applied":
        return "bg-gray-100 text-gray-700 border-gray-200";
      case "Shortlisted":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "Interviewing":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Offered":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Rejected":
        return "bg-rose-100 text-rose-700 border-rose-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // Filter jobs based on search term
  const filteredJobs = jobs.filter((job) => {
    const term = searchTerm.toLowerCase();
    return (
      job.title.toLowerCase().includes(term) ||
      job.company.toLowerCase().includes(term) ||
      job.description.toLowerCase().includes(term) ||
      job.location.toLowerCase().includes(term) ||
      job.requirements.some((r) => r.toLowerCase().includes(term))
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Recruitment Opportunities</h1>
            <p className="text-blue-100 mt-2 font-medium">
              Explore available jobs, verify eligibility, and track your applications.
            </p>
          </div>
          <button
            onClick={() => (window.location.href = "/student-dashboard")}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition duration-200 border border-white/20 backdrop-blur-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Error/Success Alert Banners */}
        {error && (
          <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-700 p-4 rounded-xl shadow-sm mb-6 font-medium">
            ⚠️ {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 p-4 rounded-xl shadow-sm mb-6 font-medium">
            🎉 {success}
          </div>
        )}

        {/* Tab Controls & Search */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-8">
          <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 self-start">
            <button
              onClick={() => setActiveTab("all-jobs")}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 ${
                activeTab === "all-jobs"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              💼 Open Job Listings ({filteredJobs.length})
            </button>
            <button
              onClick={() => setActiveTab("my-applications")}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 ${
                activeTab === "my-applications"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              📝 My Applications ({myApplications.length})
            </button>
          </div>

          {activeTab === "all-jobs" && (
            <div className="relative flex-1 max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                🔍
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search jobs by role, company, skills, location..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          )}
        </div>

        {/* Loading Indicator */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">
              Synchronizing opportunities...
            </p>
          </div>
        ) : activeTab === "all-jobs" ? (
          /* Jobs Grid */
          filteredJobs.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-6xl block mb-4 opacity-40">📂</span>
              <h3 className="text-xl font-bold text-slate-600">No open jobs available</h3>
              <p className="text-slate-400 mt-2">Check back later or try adjusting your search terms.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredJobs.map((job) => {
                const alreadyApplied = myApplications.some((app) => app.job_id?._id === job._id);
                // Check student eligibility based on profile (CGPA > 7, Arrears <= 1)
                const isEligible = studentProfile ? studentProfile.is_placement_eligible : false;

                return (
                  <div
                    key={job._id}
                    className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 font-bold rounded-lg text-xs mb-2">
                            {job.job_type}
                          </span>
                          <h3 className="text-2xl font-bold text-slate-800 leading-tight">{job.title}</h3>
                          <p className="text-slate-500 font-bold text-sm mt-1">{job.company}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs bg-slate-100 text-slate-600 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm">
                            📍 {job.location || "Remote"}
                          </span>
                          {job.salary_range && (
                            <p className="text-indigo-600 font-extrabold text-sm mt-2">{job.salary_range}</p>
                          )}
                        </div>
                      </div>

                      <p className="text-slate-600 text-sm line-clamp-3 mb-4 leading-relaxed">
                        {job.description}
                      </p>

                      {/* Requirements Tags */}
                      {job.requirements && job.requirements.length > 0 && (
                        <div className="mb-6">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                            Requirements:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {job.requirements.map((req, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-md transition"
                              >
                                {req}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4 mt-auto">
                      <div className="flex items-center gap-2">
                        {studentProfile ? (
                          isEligible ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                              ✓ Eligible
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100">
                              ⚠️ Check Eligibility
                            </span>
                          )
                        ) : (
                          <span className="text-xs text-slate-400">Complete profile to check eligibility</span>
                        )}
                      </div>

                      {alreadyApplied ? (
                        <span className="px-5 py-2.5 bg-slate-100 text-slate-400 font-bold rounded-xl text-sm border border-slate-200 cursor-not-allowed">
                          ✓ Applied
                        </span>
                      ) : (
                        <button
                          onClick={() => setSelectedJob(job)}
                          className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl text-sm transition shadow-sm hover:scale-[1.02]"
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* Student's Applications Tab */
          myApplications.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-6xl block mb-4 opacity-40">📝</span>
              <h3 className="text-xl font-bold text-slate-600">No applications submitted yet</h3>
              <p className="text-slate-400 mt-2">Explore open job listings to apply for campus placements.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myApplications.map((app) => (
                <div
                  key={app._id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition-all duration-200"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-slate-900 text-lg">
                        {app.job_id?.title || "Unknown Title"}
                      </span>
                      <span className="text-sm text-slate-500 font-medium">— {app.job_id?.company || "Unknown Company"}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-semibold uppercase tracking-wider">
                      <span>Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                      {app.job_id?.location && <span>📍 {app.job_id.location}</span>}
                      {app.job_id?.salary_range && <span>💰 {app.job_id.salary_range}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                    <div className="flex flex-col text-right">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                        Application Status
                      </span>
                      <span
                        className={`px-4 py-2 border rounded-full text-xs font-bold text-center shadow-inner uppercase tracking-wider ${getStatusColor(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* Apply Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 transform transition-all animate-in fade-in zoom-in duration-200">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6">
              <h2 className="text-2xl font-bold">Apply for Job</h2>
              <p className="text-blue-100 text-sm mt-1">
                {selectedJob.title} at {selectedJob.company}
              </p>
            </div>
            <form onSubmit={handleApply} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Cover Letter / Note to Recruiter
                </label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Introduce yourself, mention key projects, and outline why you are a good fit for this role."
                  rows={6}
                  required
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl text-sm shadow-md transition disabled:opacity-50"
                >
                  {applying ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
