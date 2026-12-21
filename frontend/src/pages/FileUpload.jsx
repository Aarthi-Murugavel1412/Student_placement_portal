import { useState, useEffect } from "react";
import axios from "axios";

export default function FileUploadPage() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [myFiles, setMyFiles] = useState([]);

  const token = localStorage.getItem("token");

  // Fetch my files on load
  useEffect(() => { fetchMyFiles(); }, [fetchMyFiles]);

  const fetchMyFiles = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/files/my-files", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyFiles(res.data.files);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError("");
    setSuccess("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a file!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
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

      setSuccess(res.data.message);
      setFile(null);
      document.getElementById("fileInput").value = "";
      fetchMyFiles(); // refresh list
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/files/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchMyFiles(); // refresh list
    } catch (err) {
      setError("Delete failed");
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType.includes("pdf")) return "📄";
    if (fileType.includes("image")) return "🖼️";
    if (fileType.includes("word")) return "📝";
    return "📁";
  };

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center px-4 py-8">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
          Secure File Upload
        </h1>
        <p className="text-center text-gray-500 mb-6 text-sm">
          🔒 Only JPG, PNG, PDF, DOC, DOCX — Max 5MB
        </p>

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

        {/* Upload Form */}
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center">
            <p className="text-gray-500 text-sm mb-3">
              Select a file to upload
            </p>
            <input
              id="fileInput"
              type="file"
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              className="w-full text-sm text-gray-500"
            />
            {file && (
              <p className="text-blue-600 text-sm mt-2">
                Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? "Uploading..." : "Upload File"}
          </button>
        </form>

        {/* My Files List */}
        {myFiles.length > 0 && (
          <div className="mt-6">
            <h3 className="font-bold text-gray-700 mb-3">
              📁 My Uploaded Files:
            </h3>
            <div className="space-y-2">
              {myFiles.map((f) => (
                <div
                  key={f._id}
                  className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {getFileIcon(f.file_type)} {f.original_name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {(f.file_size / 1024).toFixed(2)} KB •{" "}
                      {new Date(f.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(f._id)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {myFiles.length === 0 && (
          <p className="text-center text-gray-400 text-sm mt-4">
            No files uploaded yet!
          </p>
        )}
      </div>
    </div>
  );
}

