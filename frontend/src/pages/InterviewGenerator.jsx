import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const categories = ['Frontend', 'Backend', 'HR', 'Behavioral', 'System Design', 'project', 'skill', 'scenario', 'Other'];
const difficulties = ['Easy', 'Medium', 'Hard'];

const categoryColors = {
  project: { bg: 'rgba(99, 102, 241, 0.1)', text: '#818cf8', border: 'rgba(99, 102, 241, 0.2)' },
  skill: { bg: 'rgba(16, 185, 129, 0.1)', text: '#34d399', border: 'rgba(16, 185, 129, 0.2)' },
  scenario: { bg: 'rgba(245, 158, 11, 0.1)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.2)' },
  Frontend: { bg: 'rgba(236, 72, 153, 0.1)', text: '#f43f5e', border: 'rgba(236, 72, 153, 0.2)' },
  Backend: { bg: 'rgba(59, 130, 246, 0.1)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.2)' },
  HR: { bg: 'rgba(139, 92, 246, 0.1)', text: '#a78bfa', border: 'rgba(139, 92, 246, 0.2)' },
  Behavioral: { bg: 'rgba(245, 158, 11, 0.1)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.2)' },
  'System Design': { bg: 'rgba(20, 184, 166, 0.1)', text: '#2dd4bf', border: 'rgba(20, 184, 166, 0.2)' },
  Other: { bg: 'rgba(100, 116, 139, 0.1)', text: '#94a3b8', border: 'rgba(100, 116, 139, 0.2)' }
};

const diffColors = {
  Easy: { bg: 'rgba(16, 185, 129, 0.1)', text: '#10b981', border: 'rgba(16, 185, 129, 0.2)' },
  Medium: { bg: 'rgba(245, 158, 11, 0.1)', text: '#f59e0b', border: 'rgba(245, 158, 11, 0.2)' },
  Hard: { bg: 'rgba(239, 68, 68, 0.1)', text: '#ef4444', border: 'rgba(239, 68, 68, 0.2)' }
};

export default function InterviewGenerator() {
  const { user } = useSelector((state) => state.auth);
  const [questions, setQuestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDiff, setSelectedDiff] = useState('');
  const [loading, setLoading] = useState(false);

  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5003/api';

  useEffect(() => {
    const timer = setTimeout(() => fetchQuestions(searchQuery, selectedCategory, selectedDiff), 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedDiff]);

  const fetchQuestions = async (search, category, diff) => {
    setLoading(true);
    try {
      let url = `${API_BASE}/interview-questions`;
      const params = new URLSearchParams();
      
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (diff) params.append('difficulty', diff);
      
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url);
      const resData = await response.json();

      if (resData.success && Array.isArray(resData.data)) {
        setQuestions(resData.data);
      } else {
        setQuestions([]);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Section */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-8 sm:p-10 shadow-sm border border-gray-200 dark:border-gray-700 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 mb-6 border-4 border-white dark:border-gray-800 shadow-md">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
            Interview Question Board
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
            Browse our comprehensive collection of technical and behavioral interview questions. Treat this like a job board for your preparation!
          </p>

          {/* Admin Management Button */}
          {user?.role === 'admin' && (
            <div className="mt-8 flex justify-center">
              <Link 
                to="/admin/interview-questions" 
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black rounded-xl transition-all shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-1 transform border border-indigo-400/30 uppercase tracking-widest text-sm"
              >
                <span className="text-lg">＋</span>
                <span>Admin: Post New Question</span>
              </Link>
            </div>
          )}

          {/* Filters Bar */}
          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-700 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">
                Keyword Search
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. React hooks"
                  className="pl-10 w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">
                Difficulty
              </label>
              <select
                value={selectedDiff}
                onChange={(e) => setSelectedDiff(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="">All Difficulties</option>
                {difficulties.map((diff) => (
                  <option key={diff} value={diff}>{diff}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Listings Section */}
        <section>
          <div className="flex justify-between items-end mb-6 pl-2">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Latest Question Posts
            </h2>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Showing {questions.length} posts
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 dark:border-indigo-400 mb-4"></div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Fetching question posts...</p>
            </div>
          ) : questions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {questions.map((q) => {
                const diffInfo = diffColors[q.difficulty || 'Medium'];
                const catInfo = categoryColors[q.category] || categoryColors.Other;

                return (
                  <Link 
                    to={`/interview-questions/${q._id}`} 
                    key={q._id}
                    className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full cursor-pointer hover:-translate-y-1"
                  >
                    <div className="p-5 flex flex-col h-full">
                      {/* Tags row */}
                      <div className="flex gap-2 mb-3">
                        <span 
                          className="text-[0.65rem] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full border"
                          style={{ color: catInfo.text, background: catInfo.bg, borderColor: catInfo.border }}
                        >
                          {q.category}
                        </span>
                        <span 
                          className="text-[0.65rem] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full border"
                          style={{ color: diffInfo.text, background: diffInfo.bg, borderColor: diffInfo.border }}
                        >
                          {q.difficulty || 'Medium'}
                        </span>
                      </div>
                      
                      {/* Title */}
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {q.title}
                      </h3>
                      
                      {/* Description Preview */}
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-4 flex-grow">
                        {q.question}
                      </p>

                      {/* Footer tags */}
                      <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700/60 flex flex-wrap gap-1.5 break-all">
                        {q.tags && q.tags.length > 0 ? (
                          q.tags.slice(0, 3).map((tag, idx) => (
                            <span key={idx} className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md border border-gray-200 dark:border-gray-600">
                              #{tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] uppercase text-gray-400 dark:text-gray-500 py-1">
                            No additional tags
                          </span>
                        )}
                        {q.tags && q.tags.length > 3 && (
                          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md border border-gray-200 dark:border-gray-600">
                            +{q.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="text-5xl mb-4 opacity-50">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No question posts found</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                We couldn't find any questions matching your current filters. Try adjusting your search query or expanding your category selection.
              </p>
              <button 
                onClick={() => { setSearchQuery(''); setSelectedCategory(''); setSelectedDiff(''); }}
                className="mt-6 px-6 py-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-semibold rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
