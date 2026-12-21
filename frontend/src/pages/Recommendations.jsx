import { useState, useEffect } from "react";
import axios from "axios";

const PRIORITY_COLORS = {
  High: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
  Medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' },
  Low: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' }
};

const TYPE_ICONS = {
  course: '📚',
  youtube: '▶️',
  book: '📖',
  practice: '💻'
};

export default function Recommendations() {
  const urlParams = new URLSearchParams(window.location.search);
  const roleId = urlParams.get('roleId');

  const [recommendations, setRecommendations] = useState([]);
  const [stats, setStats] = useState(null);
  const [learningPaths, setLearningPaths] = useState([]);
  const [activeTab, setActiveTab] = useState('recommendations');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchRecommendations();
    fetchStats();
    fetchLearningPaths();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/recommendations/my-recommendations',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRecommendations(res.data.recommendations);
    } catch (err) {
      console.error('Fetch error');
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/recommendations/stats',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(res.data.stats);
    } catch (err) {
      console.error('Stats error');
    }
  };

  const fetchLearningPaths = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/learningpath/my-paths',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLearningPaths(res.data.paths);
    } catch (err) {
      console.error('Paths error');
    }
  };

  const handleGenerate = async () => {
    if (!roleId) {
      setError('No job role selected!');
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        `http://localhost:5000/api/recommendations/generate/${roleId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await axios.post(
        `http://localhost:5000/api/learningpath/generate/${roleId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Recommendations & Learning Path generated!');
      fetchRecommendations();
      fetchStats();
      fetchLearningPaths();
    } catch (err) {
      setError(err.response?.data?.message || 'Generation failed!');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/recommendations/accept/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchRecommendations();
      fetchStats();
    } catch (err) {
      alert('Failed!');
    }
  };

  const handleComplete = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/recommendations/complete/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchRecommendations();
      fetchStats();
    } catch (err) {
      alert('Failed!');
    }
  };

  const handleCompleteStep = async (pathId, stepNumber) => {
    try {
      await axios.put(
        `http://localhost:5000/api/learningpath/complete-step/${pathId}/${stepNumber}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchLearningPaths();
    } catch (err) {
      alert('Failed!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">

          <h1 className="text-2xl font-bold text-blue-700 text-center mb-1">
            🎯 Recommendations & Learning Path
          </h1>
          <p className="text-center text-gray-500 mb-6 text-sm">
            Personalized resources to fill your skill gaps
          </p>

          <button
            onClick={() => window.history.back()}
            className="mb-4 text-blue-600 text-sm hover:underline"
          >
            ← Back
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

          {/* Generate Button */}
          {roleId && (
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full mb-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
            >
              {loading ? 'Generating...' : '🚀 Generate Recommendations & Learning Path'}
            </button>
          )}

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Total', value: stats.total, color: 'bg-blue-50 text-blue-600' },
                { label: 'Accepted', value: stats.accepted, color: 'bg-yellow-50 text-yellow-600' },
                { label: 'Completed', value: stats.completed, color: 'bg-green-50 text-green-600' },
                { label: 'Accept Rate', value: `${stats.acceptance_rate}%`, color: 'bg-purple-50 text-purple-600' }
              ].map((s) => (
                <div key={s.label} className={`${s.color} rounded-xl p-3 text-center`}>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className="flex space-x-2 mb-6">
            {[
              { key: 'recommendations', label: '🎯 Recommendations' },
              { key: 'learning_path', label: '🗺️ Learning Path' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                  activeTab === tab.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* RECOMMENDATIONS TAB */}
          {activeTab === 'recommendations' && (
            <div className="space-y-4">
              {recommendations.length === 0 ? (
                <p className="text-center text-gray-400 text-sm">
                  No recommendations yet! Generate first.
                </p>
              ) : (
                recommendations.map((rec) => {
                  const colors = PRIORITY_COLORS[rec.priority];
                  return (
                    <div
                      key={rec._id}
                      className={`border ${colors.border} rounded-lg p-4 ${colors.bg}`}
                    >
                      {/* Header */}
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {rec.skill_name}
                            {rec.is_completed && (
                              <span className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                                ✅ Completed
                              </span>
                            )}
                            {rec.is_accepted && !rec.is_completed && (
                              <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                                📌 Accepted
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-gray-500">
                            {rec.category_name} | Gap: {rec.gap_score} pts
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${colors.bg} ${colors.text}`}>
                          {rec.priority} Priority
                        </span>
                      </div>

                      {/* Resources */}
                      <div className="space-y-2 mb-3">
                        {rec.resources.map((resource, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between bg-white rounded-lg p-2 border"
                          >
                            <div className="flex items-center space-x-2">
                              <span>{TYPE_ICONS[resource.type] || '📌'}</span>
                              <div>
                                <p className="text-xs font-medium text-gray-800">
                                  {resource.title}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {resource.platform} | {resource.duration}
                                  {resource.is_free && (
                                    <span className="ml-1 text-green-600">FREE</span>
                                  )}
                                </p>
                              </div>
                            </div>
                            
                            <a  href={resource.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-blue-600 hover:underline"
                            >
                              Open →
                            </a>
                          </div>
                        ))}
                      </div>

                      {/* Action Buttons */}
                      {!rec.is_completed && (
                        <div className="flex space-x-2">
                          {!rec.is_accepted && (
                            <button
                              onClick={() => handleAccept(rec._id)}
                              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold py-1.5 rounded-lg"
                            >
                              📌 Accept
                            </button>
                          )}
                          <button
                            onClick={() => handleComplete(rec._id)}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-1.5 rounded-lg"
                          >
                            ✅ Mark Complete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* LEARNING PATH TAB */}
          {activeTab === 'learning_path' && (
            <div>
              {learningPaths.length === 0 ? (
                <p className="text-center text-gray-400 text-sm">
                  No learning path yet! Generate first.
                </p>
              ) : (
                learningPaths.map((path) => (
                  <div key={path._id} className="mb-6">
                    {/* Path Header */}
                    <div className="bg-blue-50 rounded-xl p-4 mb-4">
                      <h3 className="font-bold text-blue-700 mb-1">
                        🗺️ {path.role_title}
                      </h3>
                      <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span>{path.completed_steps}/{path.total_steps} steps done</span>
                        <span>~{path.estimated_days} days</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-blue-600 h-3 rounded-full transition-all"
                          style={{ width: `${path.completion_percentage}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-blue-600 mt-1 text-right">
                        {path.completion_percentage}% complete
                      </p>
                    </div>

                    {/* Steps */}
                    <div className="space-y-3">
                      {path.steps.map((step) => (
                        <div
                          key={step.step_number}
                          className={`border rounded-lg p-3 ${
                            step.is_completed
                              ? 'bg-green-50 border-green-200'
                              : 'bg-white border-gray-200'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center space-x-2">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                step.is_completed
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-200 text-gray-600'
                              }`}>
                                {step.is_completed ? '✓' : step.step_number}
                              </span>
                              <div>
                                <p className="text-sm font-semibold text-gray-800">
                                  {step.skill_name}
                                </p>
                                <p className="text-xs text-gray-400">
                                  Target: {step.target_proficiency}
                                </p>
                              </div>
                            </div>
                            {!step.is_completed && (
                              <button
                                onClick={() => handleCompleteStep(path._id, step.step_number)}
                                className="text-xs bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg"
                              >
                                Done ✓
                              </button>
                            )}
                          </div>

                          {/* Resources */}
                          <div className="flex flex-wrap gap-2">
                            {step.resources.map((r, i) => (
                              <a
                                key={i}
                                href={r.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full hover:underline"
                              >
                                {r.platform} →
                              </a>
                            ))}
                          </div>

                          {step.is_completed && step.completed_at && (
                            <p className="text-xs text-green-500 mt-1">
                              Completed: {new Date(step.completed_at).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}