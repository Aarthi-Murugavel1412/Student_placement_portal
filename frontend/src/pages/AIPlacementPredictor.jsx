import { useState, useEffect } from "react";
import axios from "axios";

const READINESS_CONFIG = {
  'Not Ready': { color: 'text-red-600', bg: 'bg-red-100', bar: 'bg-red-500', emoji: '❌' },
  'Low Ready': { color: 'text-orange-600', bg: 'bg-orange-100', bar: 'bg-orange-500', emoji: '⚠️' },
  'Moderate': { color: 'text-yellow-600', bg: 'bg-yellow-100', bar: 'bg-yellow-500', emoji: '📈' },
  'High Ready': { color: 'text-blue-600', bg: 'bg-blue-100', bar: 'bg-blue-500', emoji: '🔥' },
  'Placement Ready': { color: 'text-green-600', bg: 'bg-green-100', bar: 'bg-green-500', emoji: '🎉' }
};

export default function AIPlacementPredictor() {
  const [jobRoles, setJobRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [myPredictions, setMyPredictions] = useState([]);
  const [allPredictions, setAllPredictions] = useState([]);
  const [activeTab, setActiveTab] = useState('predict');
  const [activeSection, setActiveSection] = useState('overview');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchJobRoles();
    fetchMyPredictions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchJobRoles = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/jobroles/all',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setJobRoles(res.data.jobRoles);
    } catch (err) {
      console.error('Fetch error');
    }
  };

  const fetchMyPredictions = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/ai/my-predictions',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMyPredictions(res.data.predictions);
    } catch (err) {
      console.error('Fetch predictions error');
    }
  };

  const fetchAllPredictions = async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/ai/all-predictions',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAllPredictions(res.data.predictions);
    } catch (err) {
      setError('Access denied!');
    }
  };

  const handlePredict = async () => {
    if (!selectedRole) {
      setError('Please select a job role!');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(
        `http://localhost:5000/api/ai/predict/${selectedRole}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPrediction(res.data.prediction);
      fetchMyPredictions();
    } catch (err) {
      setError(err.response?.data?.message || 'Prediction failed!');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError('');
    if (tab === 'all') fetchAllPredictions();
  };

  const config = prediction
    ? READINESS_CONFIG[prediction.readiness_label]
    : null;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-8">

          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-blue-700 mb-1">
              🤖 AI Placement Readiness Predictor
            </h1>
            <p className="text-gray-500 text-sm">
              AI-powered analysis comparing your profile vs job requirements
            </p>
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

          {/* Tabs */}
          <div className="flex space-x-2 mb-6">
            {[
              { key: 'predict', label: '🤖 Predict' },
              { key: 'history', label: '📋 My Predictions' },
              user?.role === 'tnp_officer' && { key: 'all', label: '👥 All Students' }
            ].filter(Boolean).map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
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

          {/* PREDICT TAB */}
          {activeTab === 'predict' && (
            <div>
              {/* Select Role */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Target Job Role:
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">-- Select Job Role --</option>
                  {jobRoles.map((role) => (
                    <option key={role._id} value={role._id}>
                      {role.role_title} ({role.experience_level})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handlePredict}
                disabled={loading || !selectedRole}
                className="w-full mb-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 text-lg"
              >
                {loading ? '🤖 AI Analyzing...' : '🚀 Predict My Placement Readiness'}
              </button>

              {/* Prediction Result */}
              {prediction && config && (
                <div>
                  {/* Main Score Card */}
                  <div className={`${config.bg} rounded-2xl p-6 text-center mb-6`}>
                    <p className="text-6xl mb-2">{config.emoji}</p>
                    <p className="text-5xl font-bold text-gray-800 mb-1">
                      {prediction.readiness_score}%
                    </p>
                    <p className={`text-xl font-bold ${config.color} mb-2`}>
                      {prediction.readiness_label}
                    </p>
                    <p className="text-sm text-gray-500">
                      for {prediction.role_title}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      AI Confidence: {prediction.confidence}%
                    </p>

                    {/* Score Bar */}
                    <div className="mt-4">
                      <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                          className={`${config.bar} h-4 rounded-full transition-all`}
                          style={{ width: `${prediction.readiness_score}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>0% Not Ready</span>
                        <span>85%+ Placement Ready</span>
                      </div>
                    </div>
                  </div>

                  {/* Profile vs Job Comparison */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-xl p-4 text-center">
                      <p className="text-xs text-gray-500 mb-1">Your Profile Score</p>
                      <p className="text-3xl font-bold text-blue-600">
                        {prediction.student_profile_score}
                      </p>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${prediction.student_profile_score}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4 text-center">
                      <p className="text-xs text-gray-500 mb-1">Job Requirement Score</p>
                      <p className="text-3xl font-bold text-gray-600">100</p>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div className="bg-gray-500 h-2 rounded-full w-full"></div>
                      </div>
                    </div>
                  </div>

                  {/* Section Tabs */}
                  <div className="flex space-x-1 mb-4 overflow-x-auto">
                    {[
                      { key: 'overview', label: '📊 Overview' },
                      { key: 'comparison', label: '⚖️ Comparison' },
                      { key: 'insights', label: '💡 Insights' },
                      { key: 'features', label: '🔢 Features' }
                    ].map((s) => (
                      <button
                        key={s.key}
                        onClick={() => setActiveSection(s.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                          activeSection === s.key
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {/* OVERVIEW SECTION */}
                  {activeSection === 'overview' && (
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Total Skills', value: prediction.features.total_skills, color: 'bg-blue-50 text-blue-600' },
                        { label: 'Verified Skills', value: prediction.features.verified_skills, color: 'bg-green-50 text-green-600' },
                        { label: 'Avg Quiz Score', value: `${prediction.features.avg_quiz_score}%`, color: 'bg-yellow-50 text-yellow-600' },
                        { label: 'Certified Skills', value: prediction.features.certified_skills, color: 'bg-purple-50 text-purple-600' },
                        { label: 'Must Have Met', value: `${prediction.features.must_have_met}/${prediction.features.must_have_total}`, color: 'bg-red-50 text-red-600' },
                        { label: 'Gap Match', value: `${prediction.features.overall_gap_match}%`, color: 'bg-orange-50 text-orange-600' },
                        { label: 'Evidence Score', value: prediction.features.evidence_score, color: 'bg-teal-50 text-teal-600' },
                        { label: 'Learning Done', value: `${prediction.features.learning_completion}%`, color: 'bg-indigo-50 text-indigo-600' }
                      ].map((item) => (
                        <div key={item.label} className={`${item.color} rounded-xl p-3 text-center`}>
                          <p className="text-xl font-bold">{item.value}</p>
                          <p className="text-xs mt-1">{item.label}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* COMPARISON SECTION */}
                  {activeSection === 'comparison' && (
                    <div>
                      <h3 className="font-bold text-gray-700 mb-3 text-sm">
                        ⚖️ Your Skills vs Job Requirements:
                      </h3>
                      <div className="space-y-3">
                        {prediction.skill_comparison.map((skill, i) => (
                          <div
                            key={i}
                            className={`border rounded-lg p-3 ${
                              skill.match
                                ? 'bg-green-50 border-green-200'
                                : 'bg-red-50 border-red-200'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-2">
                              <p className="text-sm font-semibold text-gray-800">
                                {skill.skill_name}
                                {skill.match && (
                                  <span className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                                    ✅ Met
                                  </span>
                                )}
                              </p>
                              {!skill.match && (
                                <span className="text-xs text-red-600 font-medium">
                                  Gap: -{skill.gap} pts
                                </span>
                              )}
                            </div>

                            {/* Dual Progress Bar */}
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-500 w-16">You:</span>
                                <div className="flex-1 bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-blue-500 h-2 rounded-full"
                                    style={{ width: `${skill.student_score}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs text-blue-600 font-bold w-8">
                                  {skill.student_score}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-500 w-16">Required:</span>
                                <div className="flex-1 bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-gray-500 h-2 rounded-full"
                                    style={{ width: `${skill.job_required_score}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs text-gray-600 font-bold w-8">
                                  {skill.job_required_score}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* INSIGHTS SECTION */}
                  {activeSection === 'insights' && (
                    <div className="space-y-4">
                      {/* Strengths */}
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h3 className="font-bold text-green-700 mb-2">
                          💪 Your Strengths:
                        </h3>
                        <ul className="space-y-1">
                          {prediction.strengths.map((s, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start space-x-2">
                              <span className="text-green-500 mt-0.5">✓</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Weaknesses */}
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <h3 className="font-bold text-red-700 mb-2">
                          ⚠️ Areas to Improve:
                        </h3>
                        <ul className="space-y-1">
                          {prediction.weaknesses.map((w, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start space-x-2">
                              <span className="text-red-500 mt-0.5">!</span>
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* AI Suggestions */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-bold text-blue-700 mb-2">
                          🤖 AI Suggestions:
                        </h3>
                        <ul className="space-y-1">
                          {prediction.ai_suggestions.map((s, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start space-x-2">
                              <span className="text-blue-500 mt-0.5">→</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* FEATURES SECTION */}
                  {activeSection === 'features' && (
                    <div>
                      <h3 className="font-bold text-gray-700 mb-3 text-sm">
                        🔢 AI Model Input Features:
                      </h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-xs text-gray-500 mb-3">
                          These are the weighted inputs used by the AI model:
                        </p>
                        {[
                          { key: 'Skill Coverage (25%)', value: prediction.features.must_have_total > 0 ? `${Math.round((prediction.features.must_have_met / prediction.features.must_have_total) * 100)}%` : '0%' },
                          { key: 'Proficiency Match (30%)', value: `${prediction.features.overall_gap_match}%` },
                          { key: 'Quiz Performance (20%)', value: `${prediction.features.avg_quiz_score}%` },
                          { key: 'Evidence Strength (15%)', value: `${Math.min((prediction.features.certified_skills * 20) + (prediction.features.evidence_score * 0.5), 100)}%` },
                          { key: 'Learning Progress (10%)', value: `${prediction.features.learning_completion}%` }
                        ].map((f, i) => (
                          <div key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                            <span className="text-xs text-gray-600">{f.key}</span>
                            <span className="text-xs font-bold text-blue-600">{f.value}</span>
                          </div>
                        ))}
                        <div className="mt-3 pt-3 border-t flex justify-between">
                          <span className="text-xs font-bold text-gray-700">
                            Final Readiness Score:
                          </span>
                          <span className="text-xs font-bold text-blue-700">
                            {prediction.readiness_score}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-3 mt-6">
                    <button
                      onClick={() => window.location.href = '/gap-analysis'}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-lg transition text-sm"
                    >
                      📊 Gap Analysis
                    </button>
                    <button
                      onClick={() => window.location.href = '/recommendations'}
                      className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition text-sm"
                    >
                      🎯 Recommendations
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MY PREDICTIONS TAB */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              {myPredictions.length === 0 ? (
                <p className="text-center text-gray-400 text-sm">
                  No predictions yet! Run AI prediction first.
                </p>
              ) : (
                myPredictions.map((pred) => {
                  const c = READINESS_CONFIG[pred.readiness_label];
                  return (
                    <div key={pred._id} className={`border rounded-lg p-4 ${c.bg}`}>
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {pred.role_title}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(pred.predicted_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-700">
                            {pred.readiness_score}%
                          </p>
                          <p className={`text-xs font-bold ${c.color}`}>
                            {pred.emoji} {pred.readiness_label}
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`${c.bar} h-2 rounded-full`}
                          style={{ width: `${pred.readiness_score}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Confidence: {pred.confidence}% | Match: {pred.match_percentage}%
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ALL PREDICTIONS - TNP Officer */}
          {activeTab === 'all' && (
            <div>
              <h3 className="font-bold text-gray-700 mb-4">
                All Student Predictions:
              </h3>
              <div className="space-y-3">
                {allPredictions.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm">
                    No predictions found!
                  </p>
                ) : (
                  allPredictions.map((pred) => {
                    const c = READINESS_CONFIG[pred.readiness_label];
                    return (
                      <div key={pred._id} className="border rounded-lg p-3 bg-gray-50">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {pred.user_email}
                            </p>
                            <p className="text-xs text-gray-400">
                              Role: {pred.role_title}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-700">
                              {pred.readiness_score}%
                            </p>
                            <span className={`text-xs font-bold ${c.color}`}>
                              {pred.readiness_label}
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                          <div
                            className={`${c.bar} h-1.5 rounded-full`}
                            style={{ width: `${pred.readiness_score}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}