import { useState, useEffect } from "react";
import axios from "axios";

export default function CybersecurityExpertSearch() {
  const [searchParams, setSearchParams] = useState({
    minSkills: 6,
    branch: "",
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [viewMode, setViewMode] = useState('card'); // 'card' or 'table'
  const token = localStorage.getItem("token");
  const API_BASE = "http://localhost:5000/api";

  const branches = ["CSE", "ECE", "ME"];

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const params = new URLSearchParams({
        minSkills: searchParams.minSkills,
      });

      if (searchParams.branch) {
        params.append("branch", searchParams.branch);
      }

      const response = await axios.get(
        `${API_BASE}/expertise/search/cybersecurity?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setResults(response.data.data || []);
    } catch (err) {
      console.error("Search error:", err);
      setError(err.response?.data?.message || "Failed to fetch experts");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSearchParams({
      minSkills: 6,
      branch: "",
    });
    setResults([]);
    setHasSearched(false);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-blue-900 mb-3 tracking-tight">
            🔐 Cybersecurity Experts Finder
          </h1>
          <p className="text-blue-600 font-bold uppercase tracking-widest text-sm">
            Discover Advanced Domain Specialists
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 mb-12 border border-white/20 backdrop-blur-sm">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              {/* Min Skills */}
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                  Minimum Cyber Skills
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={searchParams.minSkills}
                    onChange={(e) =>
                      setSearchParams({
                        ...searchParams,
                        minSkills: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-600 transition-all font-bold text-gray-700 outline-none"
                  />
                  <div className="absolute right-4 top-4 text-gray-300">🎯</div>
                </div>
              </div>

              {/* Branch Filter */}
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                  Target Branch
                </label>
                <div className="relative">
                  <select
                    value={searchParams.branch}
                    onChange={(e) =>
                      setSearchParams({
                        ...searchParams,
                        branch: e.target.value,
                      })
                    }
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-600 transition-all font-bold text-gray-700 outline-none appearance-none"
                  >
                    <option value="">All Branches</option>
                    {branches.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-4 text-gray-300">🏢</div>
                </div>
              </div>

              {/* Search Button */}
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-black py-4 px-8 rounded-2xl transition-all shadow-xl hover:shadow-blue-200 flex items-center justify-center gap-3 transform hover:-translate-y-1"
                >
                  {loading ? "🔄 SEARCHING..." : "🔍 FIND EXPERTS"}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-full text-gray-400 hover:text-gray-600 font-bold text-xs uppercase tracking-widest transition"
            >
              Reset All Filters
            </button>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-2 border-red-100 text-red-600 px-6 py-4 rounded-2xl mb-8 font-bold flex items-center shadow-sm">
            <span className="mr-3 text-xl">⚠️</span> {error}
          </div>
        )}

        {/* Results */}
        {hasSearched && (
          <div>
            <div className="flex flex-col md:flex-row justify-between items-center bg-blue-50 rounded-2xl p-6 mb-6 border border-blue-100 gap-4">
              <div>
                <h2 className="text-2xl font-black text-blue-900">
                  {loading
                    ? "🔄 Loading..."
                    : `✅ Found ${results.length} Expert${results.length !== 1 ? "s" : ""}`}
                </h2>
                <p className="text-sm text-blue-700 font-medium mt-1">
                  Criteria: Min {searchParams.minSkills} cyber skills 
                  {searchParams.branch && ` • Branch: ${searchParams.branch}`}
                </p>
              </div>
              <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-200">
                <button 
                  onClick={() => setViewMode('card')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition ${viewMode === 'card' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  🎴 Cards
                </button>
                <button 
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition ${viewMode === 'table' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  📊 Table
                </button>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-gray-200 rounded-3xl p-16 text-center shadow-inner">
                <div className="text-6xl mb-4 opacity-20">🔍</div>
                <p className="text-gray-400 font-bold text-xl">No experts found matching your criteria</p>
                <p className="text-gray-400 text-sm mt-2">Try reducing the minimum skill count or changing branches.</p>
              </div>
            ) : viewMode === 'card' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                {results.map((expert, idx) => (
                  <div
                    key={expert._id}
                    className="bg-white rounded-[2rem] shadow-xl hover:shadow-2xl transition-all p-8 border border-gray-100 group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-all opacity-40"></div>
                    
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          👤
                        </div>
                        <span className="bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full font-black text-xs uppercase tracking-widest border border-blue-100">
                          {expert.department || "N/A"}
                        </span>
                      </div>

                      <h3 className="text-2xl font-black text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                        {expert.full_name}
                      </h3>
                      <p className="text-sm text-gray-500 font-medium mb-6">{expert.email}</p>

                      <div className="grid grid-cols-3 gap-4 mb-8">
                        <div className="bg-gray-50 p-4 rounded-2xl text-center border border-gray-100">
                          <p className="text-2xl font-black text-blue-600">{expert.cybersecurity_expert_count}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Skills</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-2xl text-center border border-gray-100">
                          <p className="text-2xl font-black text-emerald-600">{expert.cgpa || "N/A"}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">CGPA</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-2xl text-center border border-gray-100">
                          <p className="text-2xl font-black text-purple-600">
                            {expert.cybersecurity_expert_skills.filter(s => s.is_certified).length}
                          </p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Certifed</p>
                        </div>
                      </div>

                      <div className="space-y-3 mb-8">
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Core Competencies</p>
                        {expert.cybersecurity_expert_skills.slice(0, 3).map((skill, sIdx) => (
                          <div key={sIdx} className="flex items-center justify-between bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                            <span className="text-sm font-bold text-gray-700">{skill.skill_name}</span>
                            <span className="text-xs font-black text-blue-600 bg-blue-100 px-2 py-0.5 rounded-lg">{skill.quiz_score?.toFixed(1)}%</span>
                          </div>
                        ))}
                        {expert.cybersecurity_expert_skills.length > 3 && (
                          <p className="text-center text-[10px] font-bold text-blue-400">+{expert.cybersecurity_expert_skills.length - 3} more expert skills</p>
                        )}
                      </div>

                      <div className="flex gap-4 pt-4 border-t border-gray-100">
                        <a href={`mailto:${expert.email}`} className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-3 rounded-2xl transition shadow-lg text-center text-sm">
                          📧 Contact
                        </a>
                        <button className="flex-1 bg-white border-2 border-gray-100 hover:border-blue-600 hover:text-blue-600 text-gray-700 font-bold py-3 rounded-2xl transition text-sm">
                          👤 Profile
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-900 text-white">
                        <th className="px-6 py-5 text-xs font-black uppercase tracking-widest">Candidate</th>
                        <th className="px-6 py-5 text-xs font-black uppercase tracking-widest">Branch</th>
                        <th className="px-6 py-5 text-xs font-black uppercase tracking-widest">CGPA</th>
                        <th className="px-6 py-5 text-xs font-black uppercase tracking-widest">Cyber Skills</th>
                        <th className="px-6 py-5 text-xs font-black uppercase tracking-widest">Certifications</th>
                        <th className="px-6 py-5 text-xs font-black uppercase tracking-widest">Avg Quiz</th>
                        <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {results.map((expert) => (
                        <tr key={expert._id} className="hover:bg-blue-50/30 transition-colors group">
                          <td className="px-6 py-5">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-lg mr-3 shadow-inner font-bold text-blue-600">
                                {expert.full_name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{expert.full_name}</p>
                                <p className="text-[10px] text-gray-400 font-medium">{expert.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-black uppercase tracking-widest">
                              {expert.department || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-5 font-bold text-gray-700">{expert.cgpa || "N/A"}</td>
                          <td className="px-6 py-5">
                            <div className="flex items-center">
                              <span className="text-lg font-black text-blue-600 mr-2">{expert.cybersecurity_expert_count}</span>
                              <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full" style={{ width: `${(expert.cybersecurity_expert_count / 14) * 100}%` }}></div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase tracking-widest">
                              {expert.cybersecurity_expert_skills.filter(s => s.is_certified).length} Certified
                            </span>
                          </td>
                          <td className="px-6 py-5 font-black text-blue-700">
                            {(expert.cybersecurity_expert_skills.reduce((acc, s) => acc + (s.quiz_score || 0), 0) / expert.cybersecurity_expert_skills.length).toFixed(1)}%
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex justify-center gap-2">
                              <button className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                                📧
                              </button>
                              <button className="p-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-900 hover:text-white transition-all shadow-sm">
                                👤
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!hasSearched && (
          <div className="bg-white rounded-[3rem] shadow-2xl p-20 text-center border border-white/20">
            <div className="text-8xl mb-8 animate-pulse">🛡️</div>
            <h2 className="text-4xl font-black text-gray-900 mb-4">
              Expert Domain Search
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto font-medium leading-relaxed">
              Use the filters above to identify top-tier cybersecurity specialists. 
              Search by skill count and academic branch to find the perfect candidates for advanced roles.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
