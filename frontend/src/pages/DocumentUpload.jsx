import { useState, useEffect } from "react";
import axios from "axios";

const DOCUMENT_TYPES = [
  { value: "certification", label: "🏆 Certification", score: 30 },
  { value: "project_report", label: "📋 Project Report", score: 25 },
  { value: "internship_letter", label: "🏢 Internship Letter", score: 25 },
  { value: "github_link", label: "🐙 GitHub Link", score: 20 },
  { value: "transcript", label: "📄 Transcript", score: 15 },
  { value: "resume", label: "📝 Resume", score: 10 },
];

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-700",
  verified: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export default function DocumentUpload() {
  const [form, setForm] = useState({
    document_type: "certification",
    title: "",
    description: "",
    skill_name: "",
    category_name: "",
    github_url: "",
  });

  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [allDocuments, setAllDocuments] = useState([]);
  const [activeTab, setActiveTab] = useState("upload");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifyNote, setVerifyNote] = useState("");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMyDocuments();
    if (["tnp_officer", "faculty"].includes(user?.role)) {
      fetchAllDocuments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMyDocuments = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/documents/my-documents",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setDocuments(res.data.documents);
    } catch (err) {
      console.error("Fetch error");
    }
  };

  const fetchAllDocuments = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/documents/all-documents",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAllDocuments(res.data.documents);
    } catch (err) {
      console.error("Fetch all error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("document_type", form.document_type);
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("skill_name", form.skill_name);
      formData.append("category_name", form.category_name);
      if (form.github_url) formData.append("github_url", form.github_url);
      if (file) formData.append("document", file);

      const res = await axios.post(
        "http://localhost:5000/api/documents/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      setSuccess(res.data.message);
      setForm({
        document_type: "certification",
        title: "",
        description: "",
        skill_name: "",
        category_name: "",
        github_url: "",
      });
      setFile(null);
      fetchMyDocuments();
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed!");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (docId, status) => {
    try {
      await axios.put(
        `http://localhost:5000/api/documents/verify/${docId}`,
        { status, note: verifyNote },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      fetchAllDocuments();
      setVerifyNote("");
      alert(`Document ${status} successfully!`);
    } catch (err) {
      alert("Verification failed!");
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await axios.delete(
        `http://localhost:5000/api/documents/delete/${docId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      fetchMyDocuments();
    } catch (err) {
      alert("Delete failed!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            📁 Project & Certification Upload
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Upload evidence to verify your expertise
          </p>

          <button
            onClick={() => window.history.back()}
            className="mb-4 text-blue-600 text-sm hover:underline"
          >
            ← Back to Dashboard
          </button>

          {/* Tabs */}
          <div className="flex space-x-2 mb-6">
            {[
              { key: "upload", label: "📤 Upload Document" },
              { key: "my", label: "📋 My Documents" },
              ["tnp_officer", "faculty"].includes(user?.role) && {
                key: "verify",
                label: "✅ Verify Documents",
              },
            ]
              .filter(Boolean)
              .map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                    activeTab === tab.key
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
          </div>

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

          {/* UPLOAD TAB */}
          {activeTab === "upload" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Document Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DOCUMENT_TYPES.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, document_type: type.value })
                      }
                      className={`p-2 rounded-lg border-2 text-xs font-medium transition ${
                        form.document_type === type.value
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-600"
                      }`}
                    >
                      {type.label}
                      <span className="block text-xs text-green-600">
                        +{type.score} pts
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. AWS Solutions Architect Certificate"
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Skill Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Related Skill
                </label>
                <input
                  type="text"
                  value={form.skill_name}
                  onChange={(e) =>
                    setForm({ ...form, skill_name: e.target.value })
                  }
                  placeholder="e.g. AWS, Python, React"
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Brief description..."
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* GitHub URL or File */}
              {form.document_type === "github_link" ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    value={form.github_url}
                    onChange={(e) =>
                      setForm({ ...form, github_url: e.target.value })
                    }
                    placeholder="https://github.com/username/repository"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload File (PDF, JPG, PNG, DOC — Max 10MB)
                  </label>
                  <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 text-center">
                    <input
                      type="file"
                      onChange={(e) => setFile(e.target.files[0])}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      className="w-full text-sm"
                      required
                    />
                    {file && (
                      <p className="text-blue-600 text-xs mt-2">
                        Selected: {file.name} ({(file.size / 1024).toFixed(2)}{" "}
                        KB)
                      </p>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
              >
                {loading ? "Uploading..." : "📤 Upload Document"}
              </button>
            </form>
          )}

          {/* MY DOCUMENTS TAB */}
          {activeTab === "my" && (
            <div>
              {documents.length === 0 ? (
                <p className="text-center text-gray-400 text-sm">
                  No documents uploaded yet!
                </p>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc._id}
                      className="border rounded-lg p-4 bg-gray-50"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {doc.title}
                          </p>
                          <p className="text-xs text-blue-600">
                            {doc.document_type} | Skill: {doc.skill_name}
                          </p>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-bold ${STATUS_COLORS[doc.verification_status]}`}
                        >
                          {doc.verification_status === "pending" && "⏳"}
                          {doc.verification_status === "verified" && "✅"}
                          {doc.verification_status === "rejected" && "❌"}{" "}
                          {doc.verification_status}
                        </span>
                      </div>

                      {doc.description && (
                        <p className="text-xs text-gray-500 mb-2">
                          {doc.description}
                        </p>
                      )}

                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-green-600 font-medium">
                            Evidence Score: +{doc.evidence_score} pts
                          </span>
                          {doc.github_url && (
                            <a
                              href={doc.github_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-blue-600 hover:underline"
                            >
                              🐙 View GitHub
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(doc._id)}
                          className="text-red-400 hover:text-red-600 text-xs"
                        >
                          Delete
                        </button>
                      </div>

                      {doc.verification_note && (
                        <p className="text-xs text-gray-500 mt-2 bg-gray-100 p-2 rounded">
                          Note: {doc.verification_note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VERIFY TAB */}
          {activeTab === "verify" &&
            ["tnp_officer", "faculty"].includes(user?.role) && (
              <div>
                <h3 className="font-bold text-gray-700 mb-3">
                  All Submitted Documents:
                </h3>
                {allDocuments.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm">
                    No documents to verify!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {allDocuments.map((doc) => (
                      <div
                        key={doc._id}
                        className="border rounded-lg p-4 bg-gray-50"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold text-gray-800">
                              {doc.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              📧 {doc.user_email} | {doc.document_type} |{" "}
                              {doc.skill_name}
                            </p>
                          </div>
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-bold ${STATUS_COLORS[doc.verification_status]}`}
                          >
                            {doc.verification_status}
                          </span>
                        </div>

                        {doc.github_url && (
                          <a
                            href={doc.github_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-blue-600 hover:underline block mb-2"
                          >
                            🐙 View GitHub Repository
                          </a>
                        )}

                        {doc.verification_status === "pending" && (
                          <div className="mt-3 space-y-2">
                            <input
                              type="text"
                              placeholder="Add verification note (optional)"
                              value={verifyNote}
                              onChange={(e) => setVerifyNote(e.target.value)}
                              className="w-full border rounded-lg px-3 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                            <div className="flex space-x-2">
                              <button
                                onClick={() =>
                                  handleVerify(doc._id, "verified")
                                }
                                className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-2 rounded-lg"
                              >
                                ✅ Verify
                              </button>
                              <button
                                onClick={() =>
                                  handleVerify(doc._id, "rejected")
                                }
                                className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 rounded-lg"
                              >
                                ❌ Reject
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
