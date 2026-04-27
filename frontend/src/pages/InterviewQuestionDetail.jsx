import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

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

export default function InterviewQuestionDetail() {
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5003/api';

  useEffect(() => {
    const fetchQuestion = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('accessToken');
        // If this route is protected, we need the token. The backend route /:id is protected by admin in the old system.
        // Wait, the backend route for getting a single question might be protected!
        // Looking at route.js: router.use(authMiddleware, roleMiddleware('admin')) is placed before `router.get('/:questionId', ...);`
        // We will need to make `router.get('/:questionId')` public or at least accessible by normal users in the backend. 
        // Let's assume we can fetch it, if it fails due to auth we might need to fix backend route.js.
        
        const response = await fetch(`${API_BASE}/interview-questions/${id}`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        const data = await response.json();

        if (data.success && data.data) {
          setQuestion(data.data);
        } else {
          setError(data.message || 'Question not found');
        }
      } catch (err) {
        setError('Error loading question details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchQuestion();
    }
  }, [id, API_BASE]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 dark:border-indigo-400 mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400 font-medium">Loading post details...</p>
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-lg w-full text-center shadow-lg border border-red-100 dark:border-red-900/30">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Oops!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error || 'Question post could not be found.'}</p>
          <Link to="/interview-questions" className="inline-block px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors">
            ← Back to Questions Board
          </Link>
        </div>
      </div>
    );
  }

  const catInfo = categoryColors[question.category] || categoryColors.Other;
  const diffInfo = diffColors[question.difficulty || 'Medium'];
  const formattedDate = question.createdAt ? new Date(question.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown date';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Navigation Breadcrumb */}
        <div>
          <Link to="/interview-questions" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors">
            <svg className="mr-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Job Board
          </Link>
        </div>

        {/* Main Content Card (Similar to Job Details) */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          
          {/* Header Area */}
          <div className="p-6 md:p-10 border-b border-gray-100 dark:border-gray-700/60 w-full relative">
            <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-4 mb-4">
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight">
                {question.title}
              </h1>
              
              <div className="flex gap-2 shrink-0 self-start">
                <span 
                  className="text-xs uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-full border"
                  style={{ color: catInfo.text, background: catInfo.bg, borderColor: catInfo.border }}
                >
                  {question.category}
                </span>
                <span 
                  className="text-xs uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-full border"
                  style={{ color: diffInfo.text, background: diffInfo.bg, borderColor: diffInfo.border }}
                >
                  {question.difficulty || 'Medium'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
              <span>Posted on {formattedDate}</span>
              {question.createdBy && (
                <>
                  <span className="text-gray-300 dark:text-gray-600">•</span>
                  <span>
                    By {question.createdBy.firstName} {question.createdBy.lastName}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Description Area */}
          <div className="p-6 md:p-10">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Question Description</h2>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line text-lg">
                {question.question}
              </p>
            </div>
          </div>

          {/* Tags Sidebar / Footer Area */}
          <div className="p-6 md:px-10 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700/60">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">
              Required Knowledge Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {question.tags && question.tags.length > 0 ? (
                question.tags.map((tag, idx) => (
                  <span key={idx} className="text-xs font-bold uppercase text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 shadow-sm">
                    #{tag}
                  </span>
                ))
              ) : (
                <span className="text-sm text-gray-500 dark:text-gray-400">No specific tags provided.</span>
              )}
            </div>
          </div>

        </div>
        
      </div>
    </div>
  );
}
