import { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function JobManagement() {
  const [myJobs, setMyJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Job Form State
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    company: "",
    description: "",
    requirements: "", // Comma-separated
    salary_range: "",
    location: "",
    job_type: "Full-time",
  });
  const [creating, setCreating] = useState(false);
  const [updatingAppId, setUpdatingAppId] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch recruiter's jobs
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("http://localhost:5000/api/jobs/recruiter", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyJobs(res.data.jobs || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch jobs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchJobs();
    }
  }, [token, fetchJobs]);

  // Fetch applications for a specific job
  const fetchApplications = async (job) => {
    setSelectedJob(job);
    setApplications([]);
    setError("");
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/jobs/${job._id}/applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApplications(res.data.applications || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError("");
    setSuccess("");

    try {
      // Split requirements by commas and clean spaces
      const requirementsArray = form.requirements
        .split(",")
        .map((r) => r.trim())
        .filter((r) => r !== "");

      const res = await axios.post(
        "http://localhost:5000/api/jobs/create",
        {
          ...form,
          requirements: requirementsArray,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess("Job listing posted successfully!");
      setForm({
        title: "",
        company: "",
        description: "",
        requirements: "",
        salary_range: "",
        location: "",
        job_type: "Full-time",
      });
      setShowCreateForm(false);
      fetchJobs();
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create job listing");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    setUpdatingAppId(appId);
    setError("");
    try {
      const res = await axios.put(
        `http://localhost:5000/api/jobs/applications/${appId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(`Applicant status updated to ${newStatus}`);
      // Refresh applications list
      if (selectedJob) {
        fetchApplications(selectedJob);
      }
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update applicant status");
    } finally {
      setUpdatingAppId(null);
    }
  };

  const getStatusBadge = (status) => {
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Job Listings & Applicant Control</h1>
            <p className="text-blue-100 mt-2 font-medium">
              Post new job listing roles and track applications submitted by institutional candidates.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-6 py-3 bg-white hover:bg-slate-100 text-blue-700 font-extrabold rounded-xl shadow-lg transition duration-200 hover:scale-[1.02]"
            >
              ➕ Create Job Opening
            </button>
            <button
              onClick={() => (window.location.href = "/recruiter-dashboard")}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition duration-200 border border-white/20 backdrop-blur-md"
            >
              ← Recruiter Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Alerts */}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Jobs Listing Column */}
          <div className="lg:col-span-1 space-y-6">
            <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Active Job Roles ({myJobs.length})</h2>
            {loading && myJobs.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm animate-pulse">
                Loading jobs...
              </div>
            ) : myJobs.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-slate-400 font-medium">No job postings created yet.</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="mt-4 text-sm text-blue-600 hover:underline font-bold"
                >
                  Create your first post now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myJobs.map((job) => (
                  <div
                    key={job._id}
                    onClick={() => fetchApplications(job)}
                    className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm ${
                      selectedJob?._id === job._id
                        ? "bg-blue-600 text-white border-blue-600 ring-4 ring-blue-100"
                        : "bg-white hover:bg-slate-50 border-slate-100 text-slate-800"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          selectedJob?._id === job._id
                            ? "bg-white/20 text-white"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {job.job_type}
                      </span>
                      <span className={`text-[10px] font-bold ${
                        selectedJob?._id === job._id ? "text-blue-200" : "text-slate-400"
                      }`}>
                        {job.status}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-lg mt-2 leading-snug">{job.title}</h3>
                    <p className={`text-xs mt-1 ${selectedJob?._id === job._id ? "text-blue-100" : "text-slate-500"}`}>
                      {job.company} • {job.location || "Remote"}
                    </p>
                    <div className="mt-4 pt-3 border-t border-dashed flex justify-between items-center text-xs">
                      <span className={selectedJob?._id === job._id ? "text-blue-100" : "text-slate-400"}>
                        Created: {new Date(job.created_at).toLocaleDateString()}
                      </span>
                      <span className="font-bold underline">View Applicants →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Applications Viewer Column */}
          <div className="lg:col-span-2">
            {!selectedJob ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-slate-200/60 shadow-sm flex flex-col items-center justify-center min-h-[400px]">
                <span className="text-7xl opacity-30 mb-4">👥</span>
                <h3 className="text-xl font-bold text-slate-500">Select a Job Role</h3>
                <p className="text-slate-400 text-sm mt-1 max-w-sm">
                  Click on an active job posting on the left to view, manage, and process candidate applications.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
                {/* Selected Job Header */}
                <div className="border-b pb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                      Currently viewing applications for:
                    </span>
                    <h2 className="text-3xl font-extrabold text-slate-900 leading-snug mt-1">{selectedJob.title}</h2>
                    <p className="text-slate-500 font-semibold text-sm mt-0.5">
                      {selectedJob.company} • {selectedJob.location || "Remote"}
                    </p>
                  </div>
                  <div className="bg-slate-50 border px-4 py-2.5 rounded-2xl text-right">
                    <span className="text-xs text-slate-400 font-bold block">TOTAL APPLICANTS</span>
                    <span className="text-2xl font-black text-slate-800">{applications.length}</span>
                  </div>
                </div>

                {/* Applications List */}
                {loading && applications.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
                    <p className="text-slate-400 mt-4 text-xs font-bold uppercase tracking-widest">Loading profiles...</p>
                  </div>
                ) : applications.length === 0 ? (
                  <div className="text-center py-20 border border-dashed rounded-2xl bg-slate-50/50">
                    <span className="text-5xl block opacity-40 mb-3">📭</span>
                    <p className="text-slate-400 font-bold">No candidates have applied to this role yet.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {applications.map((app) => (
                      <div
                        key={app._id}
                        className="p-5 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-slate-50/80 transition shadow-sm space-y-4"
                      >
                        {/* Candidate Basic Info Header */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-3 border-slate-200/60">
                          <div>
                            <h3 className="font-extrabold text-lg text-slate-900">{app.student.full_name}</h3>
                            <p className="text-xs text-slate-400 font-semibold">{app.student.email}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 font-bold">Status:</span>
                            <span
                              className={`px-3.5 py-1.5 border rounded-full text-xs font-bold uppercase tracking-wider ${getStatusBadge(
                                app.status
                              )}`}
                            >
                              {app.status}
                            </span>
                          </div>
                        </div>

                        {/* Candidate Academics Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-slate-700 bg-white p-4 rounded-xl border border-slate-200/50">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                              Department
                            </span>
                            <span className="font-extrabold text-sm">{app.student.department || "N/A"}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                              CGPA (Decrypted)
                            </span>
                            <span className="font-extrabold text-sm">{app.student.cgpa || "N/A"}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                              Arrears
                            </span>
                            <span className="font-extrabold text-sm">
                              {app.student.arrears !== undefined ? app.student.arrears : "N/A"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                              Recruitment Check
                            </span>
                            {app.student.is_placement_eligible ? (
                              <span className="text-xs text-emerald-600 font-black flex items-center gap-1 mt-0.5">
                                ✓ Verified Eligible
                              </span>
                            ) : (
                              <span className="text-xs text-amber-600 font-black flex items-center gap-1 mt-0.5">
                                ⚠️ Review Arrears
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Cover Letter */}
                        {app.cover_letter && (
                          <div className="bg-white p-3 rounded-lg border border-slate-200/40">
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1">
                              Cover Letter / Applicant Note
                            </span>
                            <p className="text-xs text-slate-600 italic whitespace-pre-wrap leading-relaxed">
                              "{app.cover_letter}"
                            </p>
                          </div>
                        )}

                        {/* Actions status transition bar */}
                        <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-bold text-slate-400">Update Application Status:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {["Shortlisted", "Interviewing", "Offered", "Rejected"].map((statusOption) => (
                              <button
                                key={statusOption}
                                disabled={updatingAppId === app._id || app.status === statusOption}
                                onClick={() => handleUpdateStatus(app._id, statusOption)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm ${
                                  app.status === statusOption
                                    ? "bg-slate-800 text-white cursor-default"
                                    : statusOption === "Rejected"
                                    ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/50"
                                    : statusOption === "Offered"
                                    ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/50"
                                    : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                                }`}
                              >
                                {updatingAppId === app._id && app.status !== statusOption ? "..." : statusOption}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Job Listing Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden border border-slate-100 transform transition-all animate-in fade-in zoom-in duration-200">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6">
              <h2 className="text-2xl font-bold">Post New Job Role</h2>
              <p className="text-blue-100 text-xs mt-1">
                Ensure detailed descriptions for students to understand skills required.
              </p>
            </div>
            <form onSubmit={handleCreateJob} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Full Stack Developer"
                    required
                    className="w-full border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="e.g. Google"
                    required
                    className="w-full border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Summarize the job duties, role requirements, and team context."
                  rows={4}
                  required
                  className="w-full border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Required Skills (Comma separated)
                </label>
                <input
                  type="text"
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  placeholder="e.g. React, Node.js, MongoDB, JavaScript"
                  className="w-full border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Salary Range</label>
                  <input
                    type="text"
                    value={form.salary_range}
                    onChange={(e) => setForm({ ...form, salary_range: e.target.value })}
                    placeholder="e.g. $80k - $100k"
                    className="w-full border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. New York, NY / Remote"
                    className="w-full border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Job Type</label>
                  <select
                    value={form.job_type}
                    onChange={(e) => setForm({ ...form, job_type: e.target.value })}
                    className="w-full border rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl text-sm shadow-md transition disabled:opacity-50"
                >
                  {creating ? "Posting..." : "Create Opening"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
