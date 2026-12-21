import { useState, useEffect } from "react";
import axios from "axios";

const typeColors = {
  General: "bg-blue-900/40 text-blue-300 border-blue-700",
  Urgent: "bg-red-900/40 text-red-300 border-red-700",
  "Job Drive": "bg-emerald-900/40 text-emerald-300 border-emerald-700",
  Holiday: "bg-yellow-900/40 text-yellow-300 border-yellow-700",
  Workshop: "bg-purple-900/40 text-purple-300 border-purple-700",
};

const typeIcons = {
  General: "📢",
  Urgent: "🚨",
  "Job Drive": "💼",
  Holiday: "🎉",
  Workshop: "🎓",
};

export default function AnnouncementBoard() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/announcements", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAnnouncements(res.data.announcements || []);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [token]);

  const types = ["All", "General", "Urgent", "Job Drive", "Holiday", "Workshop"];
  const filtered =
    filter === "All" ? announcements : announcements.filter((a) => a.type === filter);

  const urgentCount = announcements.filter((a) => a.type === "Urgent").length;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <button
              onClick={() => window.history.back()}
              className="text-sm text-gray-400 hover:text-white transition mb-2 flex items-center gap-1"
            >
              ← Back
            </button>
            <h1 className="text-2xl font-black">📢 Announcements</h1>
            <p className="text-gray-400 text-sm mt-1">
              Latest updates from your Placement Office
            </p>
          </div>
          {urgentCount > 0 && (
            <div className="bg-red-900/50 border border-red-700 rounded-xl px-4 py-2 text-center">
              <div className="text-2xl font-black text-red-400">{urgentCount}</div>
              <div className="text-xs text-red-300">Urgent</div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-6">
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition border ${
                filter === t
                  ? "bg-blue-600 border-blue-500 text-white"
                  : "bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-400 font-medium">No announcements yet.</p>
            <p className="text-gray-600 text-sm mt-1">
              Check back later for updates from the placement office.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((ann) => (
              <div
                key={ann._id}
                className={`bg-gray-900 rounded-2xl border p-5 transition hover:shadow-lg hover:shadow-black/30 ${
                  ann.is_pinned ? "border-yellow-700/50 shadow-yellow-900/20 shadow-md" : "border-gray-800"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    {ann.is_pinned && (
                      <span className="text-xs bg-yellow-900/40 text-yellow-400 border border-yellow-700 rounded-full px-2 py-0.5 font-bold">
                        📌 Pinned
                      </span>
                    )}
                    <span
                      className={`text-xs font-bold border rounded-full px-2 py-0.5 ${typeColors[ann.type] || typeColors.General}`}
                    >
                      {typeIcons[ann.type]} {ann.type}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 shrink-0">
                    {new Date(ann.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <h3 className="font-bold text-white text-lg leading-snug mb-2">
                  {ann.title}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {ann.content}
                </p>

                {ann.expires_at && (
                  <div className="mt-3 text-xs text-orange-400 flex items-center gap-1">
                    ⏰ Expires:{" "}
                    {new Date(ann.expires_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                )}

                <div className="mt-3 text-xs text-gray-500">
                  Posted by {ann.created_by_name || "TNP Office"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
