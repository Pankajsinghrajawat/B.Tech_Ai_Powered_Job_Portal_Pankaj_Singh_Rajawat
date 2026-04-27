import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const categories = ['Frontend', 'Backend', 'HR', 'Behavioral', 'System Design', 'project', 'skill', 'scenario', 'Other'];
const difficulties = ['Easy', 'Medium', 'Hard'];

const categoryColors = {
  project: { bg: 'rgba(99, 102, 241, 0.15)', text: '#818cf8', border: 'rgba(99, 102, 241, 0.3)' },
  skill: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' },
  scenario: { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' },
  Frontend: { bg: 'rgba(236, 72, 153, 0.15)', text: '#f43f5e', border: 'rgba(236, 72, 153, 0.3)' },
  Backend: { bg: 'rgba(59, 130, 246, 0.15)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.3)' },
  HR: { bg: 'rgba(139, 92, 246, 0.15)', text: '#a78bfa', border: 'rgba(139, 92, 246, 0.3)' },
  Behavioral: { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' },
  'System Design': { bg: 'rgba(20, 184, 166, 0.15)', text: '#2dd4bf', border: 'rgba(20, 184, 166, 0.3)' },
  Other: { bg: 'rgba(100, 116, 139, 0.15)', text: '#94a3b8', border: 'rgba(100, 116, 139, 0.3)' },
};

const diffColors = {
  Easy: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' },
  Medium: { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' },
  Hard: { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.3)' }
};

const pageStyles = `
  .iq-page { background-color: #0d1117; color: #c9d1d9; min-height: 100vh; }
  .iq-header { background: #161b22; border-bottom: 1px solid #21262d; }
  .iq-card { background: #161b22; border: 1px solid #21262d; border-radius: 12px; transition: all 0.2s; }
  .iq-card:hover { border-color: #30363d; }
  .iq-input {
    width: 100%; padding: 10px 14px; border-radius: 8px;
    background: #0d1117; border: 1px solid #21262d; color: #f0f6fc;
    font-size: 0.875rem; transition: border-color 0.2s;
  }
  .iq-input:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15); }
  .iq-input::placeholder { color: #484f58; }
  .iq-textarea { resize: vertical; min-height: 80px; }
  .iq-btn-primary {
    background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white;
    padding: 10px 24px; border-radius: 8px; font-weight: 600; font-size: 0.875rem;
    border: none; cursor: pointer; transition: all 0.2s;
  }
  .iq-btn-primary:hover { filter: brightness(1.1); transform: translateY(-1px); }
  .iq-btn-danger {
    background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3);
    padding: 6px 12px; border-radius: 6px; font-size: 0.75rem; font-weight: 600;
    cursor: pointer; transition: all 0.2s;
  }
  .iq-btn-danger:hover { background: rgba(239, 68, 68, 0.25); }
  .iq-btn-edit {
    background: rgba(99, 102, 241, 0.15); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.3);
    padding: 6px 12px; border-radius: 6px; font-size: 0.75rem; font-weight: 600;
    cursor: pointer; transition: all 0.2s;
  }
  .iq-btn-edit:hover { background: rgba(99, 102, 241, 0.25); }
  .iq-btn-cancel {
    background: #21262d; color: #8b949e; border: 1px solid #30363d;
    padding: 10px 24px; border-radius: 8px; font-weight: 600; font-size: 0.875rem;
    cursor: pointer; transition: all 0.2s;
  }
  .iq-btn-cancel:hover { background: #30363d; color: #f0f6fc; }
  .iq-btn-add {
    background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white;
    padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 0.8rem;
    border: none; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.05em;
  }
  .iq-btn-add:hover { filter: brightness(1.15); transform: translateY(-1px); }
  .iq-stat-card {
    background: #161b22; border: 1px solid #21262d; border-radius: 10px;
    padding: 16px 20px; display: flex; align-items: center; gap: 12px;
  }
  .iq-form-slide { animation: slideDown 0.3s ease-out; }
  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-12px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .iq-badge {
    padding: 3px 10px; border-radius: 20px; font-size: 0.7rem;
    font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
    display: inline-block;
  }
  
  .iq-job-card {
    background: #161b22; border: 1px solid #30363d; border-radius: 12px;
    padding: 20px; display: flex; flex-direction: column; gap: 12px;
    transition: all 0.2s;
  }
  .iq-job-card:hover { border-color: #8b5cf6; transform: translateY(-2px); box-shadow: 0 4px 20px rgba(0,0,0,0.3); }
`;

export default function AdminInterviewQuestions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [activeTab, setActiveTab] = useState('manage'); // 'manage' or 'create'
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    difficulty: 'Medium',
    question: '',
    tags: ''
  });

  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5003/api';

  useEffect(() => {
    if (activeTab === 'manage') {
      const timer = setTimeout(() => fetchQuestions(), 300);
      return () => clearTimeout(timer);
    }
  }, [filterCategory, filterDifficulty, searchQuery, activeTab]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/interview-questions`;
      const params = new URLSearchParams();
      if (filterCategory) params.append('category', filterCategory);
      if (filterDifficulty) params.append('difficulty', filterDifficulty);
      if (searchQuery) params.append('search', searchQuery);
      
      if (params.toString()) url += `?${params.toString()}`;

      const token = localStorage.getItem('accessToken');
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setQuestions(data.data || []);
      } else {
        toast.error('Failed to fetch questions');
      }
    } catch (error) {
      toast.error('Error fetching questions: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.category || !formData.question || !formData.difficulty) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId
        ? `${API_BASE}/interview-questions/${editingId}`
        : `${API_BASE}/interview-questions`;

      const token = localStorage.getItem('accessToken');
      if (!token) {
        toast.error('Not authenticated. Please login again.');
        return;
      }

      const payload = { ...formData };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        toast.success(editingId ? 'Question updated!' : 'Question posted!');
        setFormData({ title: '', category: '', difficulty: 'Medium', question: '', tags: '' });
        setEditingId(null);
        setActiveTab('manage');
        fetchQuestions();
      } else {
        toast.error(data.message || 'Failed to save question');
      }
    } catch (error) {
      toast.error('Error saving question: ' + error.message);
    }
  };

  const handleEdit = (question) => {
    setFormData({
      title: question.title || '',
      category: question.category,
      difficulty: question.difficulty || 'Medium',
      question: question.question,
      tags: Array.isArray(question.tags) ? question.tags.join(', ') : ''
    });
    setEditingId(question._id);
    setActiveTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (questionId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(
        `${API_BASE}/interview-questions/${questionId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success('Question deleted!');
        fetchQuestions();
      } else {
        toast.error('Failed to delete question');
      }
    } catch (error) {
      toast.error('Error deleting question: ' + error.message);
    }
  };

  const handleCancel = () => {
    setFormData({ title: '', category: '', difficulty: 'Medium', question: '', tags: '' });
    setEditingId(null);
    setActiveTab('manage');
  };

  // Stats
  const totalQuestions = questions.length;
  const frontendCount = questions.filter(q => q.category === 'Frontend').length;
  const backendCount = questions.filter(q => q.category === 'Backend').length;
  const systemDesignCount = questions.filter(q => q.category === 'System Design').length;

  return (
    <div className="iq-page pb-10">
      <style>{pageStyles}</style>

      {/* Header */}
      <header className="iq-header sticky top-0 z-50 px-6 py-4 mb-6" style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <div className="flex items-center gap-3">
              <Link to="/admin" className="text-slate-500 hover:text-white transition text-sm">← Dashboard</Link>
              <span className="text-slate-700">|</span>
              <h1 className="text-xl font-black text-white">Interview Board 💼</h1>
            </div>
            <p className="text-slate-500 text-sm mt-0.5">Post and manage interview questions like job listings</p>
          </div>
          <div className="flex gap-2 bg-[#21262d] p-1 rounded-lg">
            <button 
              onClick={() => { handleCancel(); setActiveTab('manage'); }}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'manage' ? 'bg-[#30363d] text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              📋 Manage Posts
            </button>
            <button 
              onClick={() => setActiveTab('create')}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'create' ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              ＋ {editingId ? 'Edit Post' : 'Post Question'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6">
        
        {activeTab === 'manage' && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="iq-stat-card">
                <div className="p-2 rounded-lg text-xl" style={{ background: '#21262d', border: '1px solid #30363d' }}>📊</div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Total Posts</p>
                  <p className="text-2xl font-bold text-white">{totalQuestions}</p>
                </div>
              </div>
              <div className="iq-stat-card">
                <div className="p-2 rounded-lg text-xl" style={{ background: categoryColors.Frontend.bg, border: `1px solid ${categoryColors.Frontend.border}` }}>🎨</div>
                <div>
                  <p className="text-xs uppercase font-semibold tracking-wider" style={{ color: categoryColors.Frontend.text }}>Frontend</p>
                  <p className="text-2xl font-bold text-white">{frontendCount}</p>
                </div>
              </div>
              <div className="iq-stat-card">
                <div className="p-2 rounded-lg text-xl" style={{ background: categoryColors.Backend.bg, border: `1px solid ${categoryColors.Backend.border}` }}>⚙️</div>
                <div>
                  <p className="text-xs uppercase font-semibold tracking-wider" style={{ color: categoryColors.Backend.text }}>Backend</p>
                  <p className="text-2xl font-bold text-white">{backendCount}</p>
                </div>
              </div>
              <div className="iq-stat-card">
                <div className="p-2 rounded-lg text-xl" style={{ background: categoryColors['System Design'].bg, border: `1px solid ${categoryColors['System Design'].border}` }}>🏗️</div>
                <div>
                  <p className="text-xs uppercase font-semibold tracking-wider" style={{ color: categoryColors['System Design'].text }}>System Design</p>
                  <p className="text-2xl font-bold text-white">{systemDesignCount}</p>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="iq-card p-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Search</label>
                  <input 
                    type="text" 
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)} 
                    className="iq-input" 
                    placeholder="Search by title or tags..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Filter by Category</label>
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="iq-input">
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Difficulty</label>
                  <select value={filterDifficulty} onChange={(e) => setFilterDifficulty(e.target.value)} className="iq-input">
                    <option value="">All Difficulties</option>
                    {difficulties.map(diff => (
                      <option key={diff} value={diff}>{diff}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Posts Grid */}
            {loading ? (
              <div className="text-center py-16">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                <p className="mt-3 text-slate-500 font-medium">Loading posts...</p>
              </div>
            ) : questions.length === 0 ? (
              <div className="iq-card p-12 text-center">
                <div className="text-5xl mb-4">📭</div>
                <p className="text-slate-400 font-semibold text-lg">No questions found</p>
                <p className="text-slate-600 text-sm mt-1">Click "Post Question" to create your first listing</p>
                <button onClick={() => setActiveTab('create')} className="iq-btn-primary mt-6">
                  ＋ Post Question
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {questions.map((q) => {
                  const catColor = categoryColors[q.category] || categoryColors.Other;
                  const diffColor = diffColors[q.difficulty] || diffColors.Medium;
                  
                  return (
                    <div key={q._id} className="iq-job-card">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-[#e2e8f0] font-bold text-lg leading-tight line-clamp-2 pr-4">{q.title}</h3>
                        <div className="flex gap-2 shrink-0">
                          <button onClick={() => handleEdit(q)} className="iq-btn-edit py-1">✏️ Edit</button>
                          <button onClick={() => handleDelete(q._id)} className="iq-btn-danger py-1">🗑️</button>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="iq-badge" style={{ background: catColor.bg, color: catColor.text, border: `1px solid ${catColor.border}` }}>
                          {q.category}
                        </span>
                        <span className="iq-badge" style={{ background: diffColor.bg, color: diffColor.text, border: `1px solid ${diffColor.border}` }}>
                          {q.difficulty || 'Medium'}
                        </span>
                      </div>
                      
                      <p className="text-slate-400 text-sm line-clamp-3 mb-2 flex-grow">
                        {q.question}
                      </p>
                      
                      {q.tags && q.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-auto">
                          {q.tags.slice(0, 4).map(tag => (
                            <span key={tag} className="text-[10px] uppercase font-bold text-slate-500 bg-[#21262d] px-2 py-1 rounded">#{tag}</span>
                          ))}
                          {q.tags.length > 4 && <span className="text-[10px] text-slate-500">+{q.tags.length - 4}</span>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Create/Edit Form Tab */}
        {activeTab === 'create' && (
          <div className="iq-card p-8 iq-form-slide max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              {editingId ? '✏️ Edit Question Post' : '✨ Post New Interview Question'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Post Title *</label>
                <input 
                  type="text" 
                  name="title" 
                  value={formData.title} 
                  onChange={handleInputChange} 
                  className="iq-input" 
                  placeholder="e.g. React.js Interview Question for Fresher" 
                  required 
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Category *</label>
                  <select name="category" value={formData.category} onChange={handleInputChange} className="iq-input" required>
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Difficulty *</label>
                  <select name="difficulty" value={formData.difficulty} onChange={handleInputChange} className="iq-input" required>
                    {difficulties.map(diff => (
                      <option key={diff} value={diff}>{diff}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Question Description *</label>
                <textarea
                  name="question"
                  value={formData.question}
                  onChange={handleInputChange}
                  className="iq-input iq-textarea"
                  placeholder="Provide the complete interview question, including any constraints or examples..."
                  required
                  style={{ minHeight: '150px' }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Tags (Optional)</label>
                <input 
                  type="text" 
                  name="tags" 
                  value={formData.tags} 
                  onChange={handleInputChange} 
                  className="iq-input" 
                  placeholder="e.g. React, JavaScript, Hooks (comma separated)" 
                />
                <p className="text-xs text-slate-500 mt-1">Separate tags with commas.</p>
              </div>

              <div className="flex gap-4 pt-4 border-t border-[#21262d]">
                <button type="submit" className="iq-btn-primary px-8">
                  {editingId ? '💾 Save Changes' : '🚀 Publish Post'}
                </button>
                <button type="button" onClick={handleCancel} className="iq-btn-cancel">
                  Discard
                </button>
              </div>
            </form>
          </div>
        )}

      </main>
    </div>
  );
}
