// frontend/src/pages/RecommendationPage.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// ── Real course platform catalog ──────────────────────────────────────────────
const COURSE_CATALOG = {
  Python: [
    {
      title: "Python for Everybody",
      platform: "Coursera",
      type: "Course",
      url: "https://www.coursera.org/specializations/python",
      icon: "🎓",
    },
    {
      title: "Complete Python Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/complete-python-bootcamp/",
      icon: "🎓",
    },
    {
      title: "Python Tutorial – Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=rfscVS0vtbw",
      icon: "▶️",
    },
    {
      title: "Python Documentation",
      platform: "python.org",
      type: "Docs",
      url: "https://docs.python.org/3/tutorial/",
      icon: "📚",
    },
  ],
  React: [
    {
      title: "React – The Complete Guide",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/react-the-complete-guide-incl-redux/",
      icon: "🎓",
    },
    {
      title: "Full Stack Open – React",
      platform: "University of Helsinki",
      type: "Course",
      url: "https://fullstackopen.com/en/",
      icon: "🎓",
    },
    {
      title: "React Crash Course",
      platform: "YouTube (Traversy Media)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=w7ejDZ8SWv8",
      icon: "▶️",
    },
    {
      title: "Official React Docs",
      platform: "react.dev",
      type: "Docs",
      url: "https://react.dev/learn",
      icon: "📚",
    },
  ],
  MongoDB: [
    {
      title: "MongoDB Basics",
      platform: "MongoDB University",
      type: "Course",
      url: "https://learn.mongodb.com/learning-paths/introduction-to-mongodb",
      icon: "🎓",
    },
    {
      title: "MongoDB & Mongoose – Node",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/the-complete-developers-guide-to-mongodb/",
      icon: "🎓",
    },
    {
      title: "MongoDB Crash Course",
      platform: "YouTube (Traversy Media)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=-56x56UppqQ",
      icon: "▶️",
    },
  ],
  DSA: [
    {
      title: "Data Structures & Algorithms",
      platform: "Coursera (UC San Diego)",
      type: "Course",
      url: "https://www.coursera.org/specializations/data-structures-algorithms",
      icon: "🎓",
    },
    {
      title: "Algorithms, Part I",
      platform: "Coursera (Princeton)",
      type: "Course",
      url: "https://www.coursera.org/learn/algorithms-part1",
      icon: "🎓",
    },
    {
      title: "DSA Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=8hly31xKli0",
      icon: "▶️",
    },
    {
      title: "LeetCode Practice",
      platform: "LeetCode",
      type: "Practice",
      url: "https://leetcode.com/",
      icon: "💻",
    },
  ],
  SQL: [
    {
      title: "SQL for Data Science",
      platform: "Coursera (UC Davis)",
      type: "Course",
      url: "https://www.coursera.org/learn/sql-for-data-science",
      icon: "🎓",
    },
    {
      title: "The Complete SQL Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/the-complete-sql-bootcamp/",
      icon: "🎓",
    },
    {
      title: "SQL Tutorial Full",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
      icon: "▶️",
    },
    {
      title: "SQLZoo Practice",
      platform: "SQLZoo",
      type: "Practice",
      url: "https://sqlzoo.net/",
      icon: "💻",
    },
  ],
  NodeJS: [
    {
      title: "Node.js, Express, MongoDB Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/nodejs-express-mongodb-bootcamp/",
      icon: "🎓",
    },
    {
      title: "Node.js Crash Course",
      platform: "YouTube (Traversy Media)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=fBNz5xF-Kx4",
      icon: "▶️",
    },
    {
      title: "Node.js Official Docs",
      platform: "nodejs.org",
      type: "Docs",
      url: "https://nodejs.org/en/docs/",
      icon: "📚",
    },
  ],
  ML: [
    {
      title: "Machine Learning Specialization",
      platform: "Coursera (Andrew Ng)",
      type: "Course",
      url: "https://www.coursera.org/specializations/machine-learning-introduction",
      icon: "🎓",
    },
    {
      title: "ML A-Z Hands-On",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/machinelearning/",
      icon: "🎓",
    },
    {
      title: "Machine Learning Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=NWONeJKn6kc",
      icon: "▶️",
    },
  ],
  AWS: [
    {
      title: "AWS Cloud Practitioner",
      platform: "Coursera (AWS)",
      type: "Course",
      url: "https://www.coursera.org/learn/aws-cloud-practitioner-essentials",
      icon: "🎓",
    },
    {
      title: "AWS Certified Solutions Architect",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/",
      icon: "🎓",
    },
    {
      title: "AWS Tutorial Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=ubCNZFQZqBE",
      icon: "▶️",
    },
  ],
  Git: [
    {
      title: "Git & GitHub Crash Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
      icon: "▶️",
    },
    {
      title: "Version Control with Git",
      platform: "Coursera (Atlassian)",
      type: "Course",
      url: "https://www.coursera.org/learn/version-control-with-git",
      icon: "🎓",
    },
    {
      title: "Pro Git Book",
      platform: "git-scm.com",
      type: "Docs",
      url: "https://git-scm.com/book/en/v2",
      icon: "📚",
    },
  ],
  OOP: [
    {
      title: "Object Oriented Programming in Java",
      platform: "Coursera (Duke)",
      type: "Course",
      url: "https://www.coursera.org/specializations/object-oriented-programming",
      icon: "🎓",
    },
    {
      title: "OOP Concepts Full Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=SiBw7os-_zI",
      icon: "▶️",
    },
  ],
  DBMS: [
    {
      title: "Database Management Essentials",
      platform: "Coursera (CU Boulder)",
      type: "Course",
      url: "https://www.coursera.org/learn/database-management",
      icon: "🎓",
    },
    {
      title: "DBMS Full Course",
      platform: "YouTube (Gate Smashers)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=T7AxM7Vqvaw",
      icon: "▶️",
    },
  ],
  WebDev: [
    {
      title: "The Web Developer Bootcamp",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/the-web-developer-bootcamp/",
      icon: "🎓",
    },
    {
      title: "Responsive Web Design",
      platform: "freeCodeCamp",
      type: "Course",
      url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
      icon: "🎓",
    },
  ],
  Docker: [
    {
      title: "Docker & Kubernetes: The Practical Guide",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/docker-kubernetes-the-practical-guide/",
      icon: "🎓",
    },
    {
      title: "Docker Crash Course",
      platform: "YouTube (freeCodeCamp)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=fqMOX6JJhGo",
      icon: "▶️",
    },
  ],
  "Big Data Analytics": [
    {
      title: "Big Data Specialization",
      platform: "Coursera (UC San Diego)",
      type: "Course",
      url: "https://www.coursera.org/specializations/big-data",
      icon: "🎓",
    },
    {
      title: "Big Data Analytics Full Course",
      platform: "YouTube (Edureka)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=1uN520pBv0U",
      icon: "▶️",
    },
    {
      title: "Hadoop & Spark with Python",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/taming-big-data-with-apache-spark-hands-on/",
      icon: "🎓",
    },
  ],
  IoT: [
    {
      title: "Introduction to IoT Specialization",
      platform: "Coursera (UC Irvine)",
      type: "Course",
      url: "https://www.coursera.org/specializations/iot",
      icon: "🎓",
    },
    {
      title: "IoT Full Course",
      platform: "YouTube (Edureka)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=6mBO2JXKJAs",
      icon: "▶️",
    },
    {
      title: "Complete Guide to IoT",
      platform: "Udemy",
      type: "Course",
      url: "https://www.udemy.com/course/complete-guide-to-iot-internet-of-things/",
      icon: "🎓",
    },
  ],
  "Cloud Computing": [
    {
      title: "Cloud Computing Specialization",
      platform: "Coursera (Illinois)",
      type: "Course",
      url: "https://www.coursera.org/specializations/cloud-computing",
      icon: "🎓",
    },
    {
      title: "Cloud Computing Full Course",
      platform: "YouTube (Edureka)",
      type: "Video",
      url: "https://www.youtube.com/watch?v=EN4fPBX0u78",
      icon: "▶️",
    },
    {
      title: "Introduction to Cloud Computing",
      platform: "IBM (Coursera)",
      type: "Course",
      url: "https://www.coursera.org/learn/introduction-to-cloud-computing",
      icon: "🎓",
    },
  ],
};

const DEFAULT_RESOURCES = (skillName) => [
  {
    title: `Search ${skillName} courses`,
    platform: "Coursera",
    type: "Course",
    url: `https://www.coursera.org/search?query=${encodeURIComponent(skillName)}`,
    icon: "🎓",
  },
  {
    title: `${skillName} tutorials`,
    platform: "Udemy",
    type: "Course",
    url: `https://www.udemy.com/courses/search/?q=${encodeURIComponent(skillName)}`,
    icon: "🎓",
  },
  {
    title: `Learn ${skillName} – Free`,
    platform: "YouTube",
    type: "Video",
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skillName + " tutorial")}`,
    icon: "▶️",
  },
];

const PRIORITY_STYLES = {
  High: {
    bg: "bg-red-50",
    border: "border-red-300",
    badge: "bg-red-500",
    text: "text-red-700",
    emoji: "🔴",
  },
  Medium: {
    bg: "bg-yellow-50",
    border: "border-yellow-300",
    badge: "bg-yellow-500",
    text: "text-yellow-700",
    emoji: "🟡",
  },
  Low: {
    bg: "bg-green-50",
    border: "border-green-300",
    badge: "bg-green-500",
    text: "text-green-700",
    emoji: "🟢",
  },
};

const TYPE_STYLES = {
  Course: "bg-blue-100 text-blue-700",
  Video: "bg-red-100 text-red-700",
  Docs: "bg-purple-100 text-purple-700",
  Practice: "bg-green-100 text-green-700",
};

export default function RecommendationPage() {
  const [quizRecs, setQuizRecs] = useState([]); // from quiz result page
  const [dbRecs, setDbRecs] = useState([]); // stored in DB
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState("smart");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const studentId = user?.id || user?._id;
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  console.log("📊 Recommendation Page Loaded:", { studentId, token: !!token });

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Load skillgap-based smart recommendations
      try {
        const gapRes = await axios.get(
          `http://localhost:5000/api/recommendations/skillgap/${studentId}`,
          { headers },
        );
        // Build enriched recs from gap data
        const gapSkills = Object.entries(gapRes.data?.recommendations || {}).map(
          ([skillName, info]) => ({
            skill: skillName,
            gap: info.gap,
            priority: info.gap >= 4 ? "High" : info.gap >= 2 ? "Medium" : "Low",
            resources: COURSE_CATALOG[skillName] || DEFAULT_RESOURCES(skillName),
          }),
        );
        setQuizRecs(gapSkills);
      } catch (gapErr) {
        if (gapErr.response?.status === 404) {
          setQuizRecs([]);
        } else {
          console.error("Load skill gap recs error:", gapErr);
        }
      }

      // 2. Load stored DB recommendations
      const dbRes = await axios.get(
        `http://localhost:5000/api/recommendations/${studentId}`,
        { headers },
      );
      setDbRecs(dbRes.data || []);
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Could not load recommendations";
      const errorDetails = err.response?.data?.details
        ? ` - ${JSON.stringify(err.response.data.details)}`
        : "";
      const fullError = `${errorMsg}${errorDetails}. Make sure the backend is running.`;
      setError(fullError);
      console.error("Load error:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      // Pull skill gap to generate from
      const gapRes = await axios.get(
        `http://localhost:5000/api/skillgap/${studentId}`,
        { headers },
      );
      const latestGap = gapRes.data?.[0];
      if (!latestGap) {
        setError(
          "No skill gap data found. Please run a skill gap analysis first from your dashboard.",
        );
        setGenerating(false);
        return;
      }
      await axios.post(
        "http://localhost:5000/api/recommendations/generate",
        {
          studentId,
          jobRole: latestGap.jobRole,
          skillGaps: latestGap.skills,
        },
        { headers },
      );
      await loadAll();
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to generate recommendations";
      const errorDetails = err.response?.data?.details
        ? ` - ${JSON.stringify(err.response.data.details)}`
        : "";
      const statusCode = err.response?.status
        ? ` (Status: ${err.response.status})`
        : "";
      setError(`${errorMsg}${errorDetails}${statusCode}`);
      console.error("Generate error:", err.response?.data || err.message);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">💡</div>
          <p className="text-blue-700 font-semibold text-lg">
            Loading your recommendations...
          </p>
        </div>
      </div>
    );
  }

  const allDbRecs = dbRecs
    .flatMap((d) => d.recommendations || [])
    .map((rec) => ({
      ...rec,
      // Use backend resources if available and not empty, otherwise fall back to COURSE_CATALOG
      resources:
        rec.resources && rec.resources.length > 0
          ? rec.resources
          : COURSE_CATALOG[rec.skill] || DEFAULT_RESOURCES(rec.skill),
    }));

  const currentRecs = activeTab === "smart" ? quizRecs : allDbRecs;
  const hasData = currentRecs.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-8 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="text-indigo-200 hover:text-white text-sm mb-4 flex items-center gap-1 transition"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold mb-1">💡 Course Recommendations</h1>
          <p className="text-indigo-200 text-sm">
            Personalized learning paths from top platforms — based on your skill
            gaps
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 p-4 rounded-xl mb-6 text-sm shadow-sm">
            <div className="flex items-start gap-2">
              <span className="text-lg flex-shrink-0">❌</span>
              <div className="flex-1 break-words">
                <p className="font-semibold mb-1">
                  Error Loading Recommendations:
                </p>
                <p className="text-xs bg-white p-2 rounded border border-red-200 font-mono whitespace-pre-wrap overflow-auto max-h-32">
                  {error}
                </p>
                <p className="text-xs mt-2 text-red-600">
                  Check browser console for more details
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Platform Legend */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <p className="text-xs font-bold text-gray-500 uppercase mb-3">
            Top Course Platforms
          </p>
          <div className="flex flex-wrap gap-3">
            {[
              { name: "Coursera", color: "bg-blue-600", icon: "🎓" },
              { name: "Udemy", color: "bg-orange-500", icon: "🎓" },
              { name: "YouTube", color: "bg-red-500", icon: "▶️" },
              { name: "freeCodeCamp", color: "bg-green-600", icon: "💻" },
              { name: "Official Docs", color: "bg-purple-600", icon: "📚" },
            ].map((p) => (
              <span
                key={p.name}
                className={`${p.color} text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1`}
              >
                {p.icon} {p.name}
              </span>
            ))}
          </div>
        </div>

        {/* Tabs + Generate button */}
        <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("smart")}
              className={`px-4 py-2 rounded-xl font-semibold text-sm transition ${
                activeTab === "smart"
                  ? "bg-indigo-600 text-white shadow"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
              }`}
            >
              🧠 Smart Recs ({quizRecs.length})
            </button>
            <button
              onClick={() => setActiveTab("saved")}
              className={`px-4 py-2 rounded-xl font-semibold text-sm transition ${
                activeTab === "saved"
                  ? "bg-indigo-600 text-white shadow"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
              }`}
            >
              📁 Saved ({allDbRecs.length})
            </button>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-semibold px-5 py-2 rounded-xl text-sm transition shadow"
          >
            {generating ? "⏳ Generating..." : "⚡ Generate from Skill Gap"}
          </button>
        </div>

        {/* Empty state */}
        {!hasData && (
          <div className="bg-white rounded-2xl shadow-sm border border-dashed border-gray-300 p-12 text-center">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">
              No Recommendations Yet
            </h3>
            <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
              {activeTab === "smart"
                ? "Complete a quiz or run a Skill Gap Analysis to get personalized course recommendations."
                : "Click 'Generate from Skill Gap' to save recommendations to your profile."}
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <button
                onClick={() => navigate("/expertise-form")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-xl text-sm transition"
              >
                🎯 Take a Skill Quiz
              </button>
              <button
                onClick={() => navigate("/skillgap")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-xl text-sm transition"
              >
                📊 Skill Gap Analysis
              </button>
            </div>
          </div>
        )}

        {/* Recommendation Cards */}
        <div className="space-y-5">
          {currentRecs
            .sort((a, b) => {
              const order = { High: 0, Medium: 1, Low: 2 };
              return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
            })
            .map((rec, i) => {
              const styles =
                PRIORITY_STYLES[rec.priority] || PRIORITY_STYLES["Low"];
              // Use COURSE_CATALOG if resources are empty or not provided
              const resources =
                rec.resources && rec.resources.length > 0
                  ? rec.resources
                  : COURSE_CATALOG[rec.skill] || DEFAULT_RESOURCES(rec.skill);
              return (
                <div
                  key={i}
                  className={`${styles.bg} border ${styles.border} rounded-2xl p-5 shadow-sm`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        {styles.emoji} {rec.skill}
                      </h3>
                      {rec.gap !== undefined && (
                        <p className="text-sm text-gray-500 mt-0.5">
                          Skill Gap:{" "}
                          <strong className={styles.text}>
                            {rec.gap} points
                          </strong>{" "}
                          below requirement
                        </p>
                      )}
                    </div>
                    <span
                      className={`${styles.badge} text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap`}
                    >
                      {rec.priority} Priority
                    </span>
                  </div>

                  {/* Course Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {resources.map((r, j) => (
                      <a
                        key={j}
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-white rounded-xl border border-gray-200 p-3 flex items-start gap-3 hover:shadow-md hover:border-indigo-300 transition group"
                      >
                        <span className="text-2xl mt-0.5">
                          {r.icon ||
                            (r.type === "Course"
                              ? "🎓"
                              : r.type === "Video"
                                ? "▶️"
                                : r.type === "Practice"
                                  ? "💻"
                                  : "📚")}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm group-hover:text-indigo-700 transition truncate">
                            {r.title}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {r.platform}
                          </p>
                          <span
                            className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                              TYPE_STYLES[r.type] || "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {r.type}
                          </span>
                        </div>
                        <span className="text-gray-300 group-hover:text-indigo-500 text-lg font-bold transition">
                          →
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>

        {/* Bottom navigation */}
        {hasData && (
          <div className="mt-8 flex gap-3 flex-wrap">
            <button
              onClick={() => navigate("/progress")}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition text-sm"
            >
              📊 View Analytics Dashboard
            </button>
            <button
              onClick={() => navigate("/expertise-form")}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition text-sm"
            >
              🎯 Take More Skill Quizzes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
