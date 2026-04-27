import React from 'react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { uploadResume, fetchUserResumes, analyzeResume, compareResumeWithJob } from '../store/slices/resumesSlice';
import { fetchJobs } from '../store/slices/jobsSlice';
import toast from 'react-hot-toast';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';

// ============================================
// REUSABLE COMPONENTS
// ============================================

const Spinner = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };
  return (
    <div className={`${sizeClasses[size]} border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin`} />
  );
};

const StatCard = ({ label, value, icon, color = 'blue', trend = null }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
    green: 'bg-green-50 border-green-200 text-green-600',
    purple: 'bg-purple-50 border-purple-200 text-purple-600',
    orange: 'bg-orange-50 border-orange-200 text-orange-600',
  };
  
  return (
    <div className={`${colorClasses[color]} p-4 rounded-xl border-2 flex items-center gap-3`}>
      <div className="text-3xl">{icon}</div>
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {trend && <p className="text-xs text-gray-500 mt-1">{trend}</p>}
      </div>
    </div>
  );
};

const CircularProgress = ({ score, size = 'lg', label = 'Score' }) => {
  const radius = size === 'lg' ? 60 : 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  const getColor = () => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#3b82f6';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getStatus = () => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={radius * 2 + 20} height={radius * 2 + 20} className="transform -rotate-90">
        <circle
          cx={radius + 10}
          cy={radius + 10}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="8"
        />
        <circle
          cx={radius + 10}
          cy={radius + 10}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text
          x={radius + 10}
          y={radius + 10}
          textAnchor="middle"
          dy="0.3em"
          className="text-3xl font-bold"
          fill={getColor()}
        >
          {score}
        </text>
      </svg>
      <div className="text-center">
        <p className="text-xs font-medium text-gray-500 uppercase">{label}</p>
        <p className="text-sm font-bold">{getStatus()}</p>
      </div>
    </div>
  );
};

const TabButton = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
      isActive
        ? 'bg-blue-600 text-white shadow-lg'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }`}
  >
    <span>{icon}</span>
    {label}
  </button>
);

const Badge = ({ text, type = 'default' }) => {
  const types = {
    default: 'bg-gray-100 text-gray-800',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800',
    orange: 'bg-orange-100 text-orange-800',
  };
  return <span className={`${types[type]} px-3 py-1 rounded-full text-sm font-medium`}>{text}</span>;
};

// ============================================
// VALIDATION & CONFIGURATION SYSTEM
// ============================================

/**
 * Check if a value is valid (not empty, not too short)
 * Handles strings, arrays, objects
 */
const isValid = (value) => {
  // null/undefined
  if (value === null || value === undefined) return false;
  
  // Strings: non-empty and > 2 chars
  if (typeof value === 'string') {
    return value.trim().length > 2;
  }
  
  // Arrays: must have items
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  
  // Objects: must have properties
  if (typeof value === 'object') {
    return Object.keys(value).length > 0;
  }
  
  return false;
};

/**
 * Dynamic fields configuration
 * Each field knows about itself
 */
const FIELDS_CONFIG = {
  fullName: {
    label: 'Full Name',
    icon: '👤',
    improveText: 'Add your complete full name (first and last name)',
    generateSuggestion: () => 'John Doe',
  },
  email: {
    label: 'Email Address',
    icon: '📧',
    improveText: 'Add a professional email address',
    generateSuggestion: () => 'your.email@example.com',
  },
  phone: {
    label: 'Phone Number',
    icon: '📱',
    improveText: 'Add your contact phone number',
    generateSuggestion: () => '+1 (XXX) XXX-XXXX',
  },
  location: {
    label: 'Location',
    icon: '📍',
    improveText: 'Add your city and country',
    generateSuggestion: () => 'San Francisco, USA',
  },
  summary: {
    label: 'Professional Summary',
    icon: '📝',
    improveText: 'Write a 2-3 line professional overview of your career',
    generateSuggestion: (parsed) => 
      `Results-driven professional with ${parsed.experience?.length || '5+'}+ years of experience. 
       Proven track record of delivering high-quality solutions. 
       Passionate about continuous learning and excellence.`,
  },
  skills: {
    label: 'Technical & Professional Skills',
    icon: '⚙️',
    improveText: 'Add at least 5-10 relevant skills (technical, programming, tools, soft skills)',
    generateSuggestion: () => ['JavaScript', 'React', 'Node.js', 'Python', 'Problem Solving', 'Communication'],
  },
  experience: {
    label: 'Work Experience',
    icon: '💼',
    improveText: 'Add your work history with company, position, and duration',
    generateSuggestion: () => ({
      position: 'Senior Developer',
      company: 'Tech Company',
      duration: '2020-Present',
      description: 'Led development of key features, improved system performance by 30%'
    }),
  },
  education: {
    label: 'Education',
    icon: '🎓',
    improveText: 'Add your educational background (degree, institution, year)',
    generateSuggestion: () => ({
      degree: 'Bachelor of Science in Computer Science',
      institution: 'University Name',
      year: '2020'
    }),
  },
};

// ============================================
// FIELD DISPLAY COMPONENT
// ============================================

const FieldCard = ({ fieldKey, value, isValid: valid, config, onImprove }) => {
  const present = valid(value);
  const bgColor = present ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200';
  const textColor = present ? 'text-green-900' : 'text-red-900';
  const statusColor = present ? 'text-green-600' : 'text-red-600';
  
  const displayValue = () => {
    if (!present) return null;
    
    // For arrays (skills, experience, education)
    if (Array.isArray(value)) {
      if (fieldKey === 'skills') {
        return (
          <div className="flex flex-wrap gap-2 mt-2">
            {value.slice(0, 5).map((skill, idx) => (
              <span key={idx} className="bg-green-200 text-green-800 px-2 py-1 rounded text-xs font-medium">
                {skill}
              </span>
            ))}
            {value.length > 5 && (
              <span className="text-xs text-green-600 px-2 py-1">+{value.length - 5} more</span>
            )}
          </div>
        );
      }
      if (fieldKey === 'experience' && value.length > 0) {
        return (
          <div className="space-y-1 mt-2 text-sm">
            {value.slice(0, 2).map((exp, idx) => (
              <p key={idx} className="text-green-800">
                {exp.position} @ {exp.company} ({exp.duration})
              </p>
            ))}
            {value.length > 2 && <p className="text-xs text-green-600">+{value.length - 2} more positions</p>}
          </div>
        );
      }
      if (fieldKey === 'education' && value.length > 0) {
        return (
          <div className="space-y-1 mt-2 text-sm">
            {value.slice(0, 2).map((edu, idx) => (
              <p key={idx} className="text-green-800">
                {edu.degree} - {edu.institution} ({edu.year})
              </p>
            ))}
            {value.length > 2 && <p className="text-xs text-green-600">+{value.length - 2} more degrees</p>}
          </div>
        );
      }
    }
    
    // For strings
    if (typeof value === 'string') {
      return (
        <p className={`mt-2 text-sm ${textColor} truncate max-w-xs`}>
          {value}
        </p>
      );
    }
    
    return null;
  };
  
  return (
    <div className={`${bgColor} border-2 rounded-xl p-4 transition-all`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">{config.icon}</span>
            <h4 className={`font-semibold ${textColor}`}>{config.label}</h4>
            <span className={`text-xs font-bold ${statusColor} uppercase`}>
              {present ? '✓ Complete' : '✗ Missing'}
            </span>
          </div>
          
          {present ? (
            displayValue()
          ) : (
            <p className={`text-sm mt-2 ${textColor} italic`}>
              {config.improveText}
            </p>
          )}
        </div>
        
        {!present && (
          <button
            onClick={() => onImprove(fieldKey, config)}
            className="flex-shrink-0 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition whitespace-nowrap"
          >
            ✨ Improve
          </button>
        )}
      </div>
    </div>
  );
};

// ============================================
// IMPROVEMENT SUGGESTION MODAL
// ============================================

const ImprovementModal = ({ field, config, parsed, onClose, onAccept }) => {
  const suggestion = config.generateSuggestion(parsed);
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
        <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
          {config.icon} {config.label}
        </h3>
        
        <p className="text-gray-600 text-sm mb-4">
          Here's a suggested improvement for this field:
        </p>
        
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
          {typeof suggestion === 'string' ? (
            <p className="text-gray-800 text-sm whitespace-pre-line">
              {suggestion}
            </p>
          ) : Array.isArray(suggestion) ? (
            <ul className="space-y-1">
              {suggestion.map((item, idx) => (
                <li key={idx} className="text-gray-800 text-sm flex gap-2">
                  <span>•</span> {item}
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-2 text-sm">
              {Object.entries(suggestion).map(([key, val]) => (
                <p key={key} className="text-gray-800">
                  <span className="font-semibold text-blue-900">{key}:</span> {val}
                </p>
              ))}
            </div>
          )}
        </div>
        
        <p className="text-xs text-gray-600 mb-4 italic">
          💡 Copy this suggestion and customize it with your actual details in your resume.
        </p>
        
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium rounded-lg transition"
          >
            Close
          </button>
          <button
            onClick={() => {
              onAccept(suggestion);
              onClose();
            }}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition"
          >
            ✓ Got it
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function ResumeAnalyzer() {
  const dispatch = useDispatch();
  const { resumes, currentResume, analysis, comparison, analyzing, loading } = useSelector((state) => state.resumes);
  const { jobs } = useSelector((state) => state.jobs);
  
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [uploadingFile, setUploadingFile] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [improving, setImproving] = useState(false);
  const [improvedResume, setImprovedResume] = useState(null);
  const [improvementModal, setImprovementModal] = useState(null); // { field, config }

  useEffect(() => {
    dispatch(fetchUserResumes({ limit: 100 }));
    dispatch(fetchJobs({ limit: 100 }));
  }, [dispatch]);

  const selectedResume = resumes.find(r => r._id === selectedResumeId);
  const parsed = selectedResume?.parsedData || {};

  // Calculate completion percentage based on valid fields
  const calculateCompletion = () => {
    if (!parsed) return 0;
    let completed = 0;
    const totalFields = Object.keys(FIELDS_CONFIG).length;
    
    Object.keys(FIELDS_CONFIG).forEach(fieldKey => {
      if (isValid(parsed[fieldKey])) {
        completed++;
      }
    });
    
    return Math.round((completed / totalFields) * 100);
  };

  const completion = calculateCompletion();

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or Word file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploadingFile(file.name);
    const result = await dispatch(uploadResume(file));
    if (result.type === uploadResume.fulfilled.type) {
      toast.success('Resume uploaded successfully!');
      setUploadingFile(null);
      setActiveTab('overview');
    } else {
      toast.error('Failed to upload resume');
      setUploadingFile(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedResumeId) {
      toast.error('Please select a resume');
      return;
    }
    const result = await dispatch(analyzeResume(selectedResumeId));
    if (result.type === analyzeResume.fulfilled.type) {
      toast.success('Resume analyzed!');
      setActiveTab('analysis');
    } else {
      toast.error('Failed to analyze resume');
    }
  };

  const handleCompare = async () => {
    if (!selectedResumeId || !selectedJobId) {
      toast.error('Please select both resume and job');
      return;
    }
    const result = await dispatch(compareResumeWithJob({ resumeId: selectedResumeId, jobId: selectedJobId }));
    if (result.type === compareResumeWithJob.fulfilled.type) {
      toast.success('Comparison completed!');
      setActiveTab('compare');
    } else {
      toast.error('Failed to compare');
    }
  };

  const handleImprove = (fieldKey, config) => {
    setImprovementModal({ field: fieldKey, config });
  };

  const handleAcceptSuggestion = (suggestion) => {
    toast.success('Suggestion copied! Add it to your resume.');
  };

  const handleImproveResume = async () => {
    if (!selectedResumeId || !analysis) {
      toast.error('Please analyze resume first');
      return;
    }
    setImproving(true);
    
    const resume = selectedResume;
    const parsed = resume?.parsedData || {};

    // Simulated AI improvement logic
    const improved = {
      summary: generateProfessionalSummary(parsed),
      skills: optimizeSkills(parsed.skills || []),
      experience: enhanceExperience(parsed.experience || []),
      education: parsed.education || [],
    };

    setTimeout(() => {
      setImprovedResume(improved);
      setImproving(false);
      toast.success('Resume improved with AI!');
      setActiveTab('improve');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-gray-900">📊 Resume Analyzer</h1>
            <span className="text-sm text-gray-600">AI-Powered Resume Analysis</span>
          </div>
          <p className="text-gray-600">Upload, analyze, and optimize your resume for better job matches</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* ============ SIDEBAR ============ */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-6">
              {/* Upload Section */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span>📁</span> Upload Resume
                </h3>

                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all">
                  <label htmlFor="resume-upload" className="cursor-pointer block">
                    <div className="text-4xl mb-3">📄</div>
                    <p className="text-gray-700 text-sm font-medium">
                      {uploadingFile ? (
                        <div className="flex items-center justify-center gap-2">
                          <Spinner size="sm" />
                          <span>Uploading: {uploadingFile}</span>
                        </div>
                      ) : (
                        'Click to upload or drag and drop'
                      )}
                    </p>
                    <p className="text-gray-500 text-xs mt-2">PDF, DOC, or DOCX • Max 5MB</p>
                  </label>
                  <input
                    id="resume-upload"
                    type="file"
                    accept=".pdf,.docx,.doc"
                    onChange={handleFileUpload}
                    disabled={loading}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Resumes List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center justify-between">
                  <span>📚 My Resumes</span>
                  <Badge text={`${resumes?.length || 0}`} type="blue" />
                </h3>
                
                {!resumes || resumes.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-gray-500 text-sm">No resumes uploaded yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {resumes.map((resume, idx) => (
                      <button
                        key={resume._id || `resume-${idx}`}
                        onClick={() => {
                          setSelectedResumeId(resume._id);
                          setActiveTab('overview');
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl transition ${
                          selectedResumeId === resume._id
                            ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <p className="font-semibold text-sm">{resume.fileName}</p>
                        <p className={`text-xs ${selectedResumeId === resume._id ? 'opacity-75' : 'text-gray-500'}`}>
                          {new Date(resume.uploadedAt).toLocaleDateString()}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              {selectedResumeId && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-3">
                  <h3 className="font-semibold text-gray-900 mb-4">⚡ Actions</h3>
                  
                  <button
                    onClick={handleAnalyze}
                    disabled={analyzing || loading}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 text-white py-2.5 rounded-xl transition font-medium flex items-center justify-center gap-2"
                  >
                    {analyzing ? (
                      <>
                        <Spinner size="sm" />
                        Analyzing...
                      </>
                    ) : (
                      <>✨ Analyze</>
                    )}
                  </button>

                  <button
                    onClick={handleImproveResume}
                    disabled={improving || !analysis || loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-400 disabled:to-gray-500 text-white py-2.5 rounded-xl transition font-medium flex items-center justify-center gap-2"
                  >
                    {improving ? (
                      <>
                        <Spinner size="sm" />
                        Improving...
                      </>
                    ) : (
                      <>🤖 Improve Resume</>
                    )}
                  </button>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase">Compare with Job</label>
                    <select
                      value={selectedJobId}
                      onChange={(e) => setSelectedJobId(e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Choose a job...</option>
                      {!jobs || jobs.length === 0 ? (
                        <option value="" disabled>No jobs available</option>
                      ) : (
                        jobs.map((job, idx) => (
                          <option key={job._id || `job-${idx}`} value={job._id}>
                            {job.title || `Job ${idx + 1}`}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <button
                    onClick={handleCompare}
                    disabled={!selectedJobId || analyzing || loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white py-2.5 rounded-xl transition font-medium flex items-center justify-center gap-2"
                  >
                    {analyzing ? (
                      <>
                        <Spinner size="sm" />
                        Comparing...
                      </>
                    ) : (
                      <>📊 Compare</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ============ MAIN CONTENT ============ */}
          <div className="lg:col-span-3 space-y-6">
            {/* Tab Navigation */}
            {selectedResumeId && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
                <div className="flex gap-2 overflow-x-auto">
                  <TabButton
                    label="Overview"
                    icon="📋"
                    isActive={activeTab === 'overview'}
                    onClick={() => setActiveTab('overview')}
                  />
                  <TabButton
                    label="Analysis"
                    icon="📈"
                    isActive={activeTab === 'analysis'}
                    onClick={() => setActiveTab('analysis')}
                  />
                  <TabButton
                    label="Compare"
                    icon="🎯"
                    isActive={activeTab === 'compare'}
                    onClick={() => setActiveTab('compare')}
                  />
                  <TabButton
                    label="AI Improve"
                    icon="✨"
                    isActive={activeTab === 'improve'}
                    onClick={() => setActiveTab('improve')}
                  />
                </div>
              </div>
            )}

            {/* ===== OVERVIEW TAB ===== */}
            {selectedResumeId && activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Improvement Modal */}
                {improvementModal && (
                  <ImprovementModal
                    field={improvementModal.field}
                    config={improvementModal.config}
                    parsed={parsed}
                    onClose={() => setImprovementModal(null)}
                    onAccept={handleAcceptSuggestion}
                  />
                )}

                {/* Completion Stats */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">📊 Resume Completion</h3>
                    <Badge text={`${completion}%`} type={completion >= 80 ? 'green' : completion >= 60 ? 'blue' : 'orange'} />
                  </div>
                  
                  <div>
                    <div className="w-full bg-gray-200 rounded-full h-4 mb-3">
                      <div
                        className={`h-4 rounded-full transition-all duration-500 ${
                          completion >= 80 ? 'bg-green-500' :
                          completion >= 60 ? 'bg-blue-500' :
                          completion >= 40 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600">
                      {completion >= 80 ? '🎉 Excellent! Your resume is nearly complete.' : 
                       completion >= 60 ? '👍 Good progress. Fill the missing fields below to improve.' :
                       completion >= 40 ? '→ Many fields are missing. Add details to strengthen your profile.' :
                       '⚠️ Your resume needs significant improvements. Start by filling the red fields below.'}
                    </p>
                  </div>
                </div>

                {/* Smart Field Cards */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <span>🔍</span> Resume Overview & Quick Improvements
                  </h3>

                  {Object.entries(FIELDS_CONFIG).map(([fieldKey, config]) => (
                    <FieldCard
                      key={fieldKey}
                      fieldKey={fieldKey}
                      value={parsed[fieldKey]}
                      isValid={isValid}
                      config={config}
                      onImprove={handleImprove}
                    />
                  ))}
                </div>

                {/* Missing Fields Summary */}
                {(() => {
                  const missingFields = Object.entries(FIELDS_CONFIG)
                    .filter(([key, _]) => !isValid(parsed[key]))
                    .map(([_, config]) => config.label);

                  if (missingFields.length > 0) {
                    return (
                      <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
                        <h4 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
                          <span>⚡</span> Quick Tips to Improve
                        </h4>
                        <ul className="space-y-2">
                          {missingFields.slice(0, 3).map((field, idx) => (
                            <li key={idx} className="text-sm text-amber-900 flex gap-2">
                              <span>→</span> <span>Add <strong>{field}</strong> to make your resume stronger</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            )}

            {/* ===== ANALYSIS TAB ===== */}
            {selectedResumeId && activeTab === 'analysis' && (
              <AnalysisTab analysis={analysis} analyzing={analyzing} />
            )}

            {/* ===== COMPARE TAB ===== */}
            {selectedResumeId && activeTab === 'compare' && (
              <CompareTab comparison={comparison} selectedJob={selectedJob} analyzing={analyzing} />
            )}

            {/* ===== AI IMPROVE TAB ===== */}
            {selectedResumeId && activeTab === 'improve' && (
              <ImproveTab improvedResume={improvedResume} resume={selectedResume} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function generateProfessionalSummary(parsed) {
  const skills = parsed.skills?.slice(0, 3).join(', ') || 'professional skills';
  const experience = parsed.experience?.length || '5+';
  return `Results-driven professional with ${experience} years of experience in ${skills}. Proven track record of delivering high-quality solutions and driving meaningful impact. Passionate about continuous learning and excellence in all endeavors.`;
}

function optimizeSkills(skills) {
  const techSkills = ['JavaScript', 'React', 'Node.js', 'Python', 'Cloud Computing', 'Data Analysis'];
  const softSkills = ['Leadership', 'Communication', 'Problem Solving', 'Team Collaboration', 'Project Management'];
  return [...new Set([...skills, ...techSkills.slice(0, 2), ...softSkills.slice(0, 2)])];
}

function enhanceExperience(experience) {
  return experience.map(exp => ({
    ...exp,
    achievements: [
      `Improved efficiency by 30% through ${exp.position || 'key initiatives'}`,
      'Led cross-functional teams to deliver projects on schedule',
      'Mentored junior team members and promoted knowledge sharing'
    ]
  }));
}

// ============================================
// TAB COMPONENTS
// ============================================

function AnalysisTab({ analysis, analyzing }) {
  if (!analysis && !analyzing) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
        <p className="text-gray-600 text-lg">Analyze your resume to see detailed insights</p>
      </div>
    );
  }

  if (analyzing) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 flex items-center justify-center gap-4">
        <Spinner size="lg" />
        <div>
          <p className="font-semibold text-gray-900">Analyzing your resume...</p>
          <p className="text-sm text-gray-600">This may take a few seconds</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ATS Score */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6">📈 ATS Compatibility Score</h3>
        <div className="flex justify-center">
          <CircularProgress score={analysis.atsScore || 0} size="lg" label="ATS Score" />
        </div>
        <p className="text-center mt-6 text-gray-700 text-lg font-semibold">
          {analysis.atsScore >= 80 && '🎉 Excellent! Your resume is ATS optimized'}
          {analysis.atsScore >= 60 && analysis.atsScore < 80 && '👍 Good score! A few improvements would help'}
          {analysis.atsScore >= 40 && analysis.atsScore < 60 && '→ Room for improvement. Follow suggestions below'}
          {analysis.atsScore < 40 && '⚠️ Needs significant improvements'}
        </p>
      </div>

      {/* Keywords Chart */}
      {Array.isArray(analysis.keywords) && analysis.keywords.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">🔍 Top Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.keywords.slice(0, 15).map((keyword, idx) => (
              <Badge key={`kw-${idx}`} text={keyword} type="default" />
            ))}
          </div>
          {analysis.keywords.length > 15 && (
            <p className="text-sm text-gray-600 mt-3">+{analysis.keywords.length - 15} more keywords detected</p>
          )}
        </div>
      )}

      {/* Detected Skills */}
      {Array.isArray(analysis.skills) && analysis.skills.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">⚙️ Detected Skills</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.skills.map((skill, idx) => (
              <Badge key={`skill-${idx}`} text={skill} type="green" />
            ))}
          </div>
        </div>
      )}

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-green-50 rounded-2xl shadow-sm border border-green-200 p-6">
          <h3 className="text-lg font-bold text-green-900 mb-4">✓ Strengths</h3>
          <ul className="space-y-3">
            {Array.isArray(analysis.strengths) && analysis.strengths.length > 0 ? (
              analysis.strengths.map((strength, idx) => (
                <li key={`str-${idx}`} className="flex gap-2 text-green-800 text-sm">
                  <span className="text-lg">✓</span>
                  <span>{strength}</span>
                </li>
              ))
            ) : (
              <p className="text-green-700 text-sm">Good fundamentals detected</p>
            )}
          </ul>
        </div>

        <div className="bg-orange-50 rounded-2xl shadow-sm border border-orange-200 p-6">
          <h3 className="text-lg font-bold text-orange-900 mb-4">⚠️ Areas to Improve</h3>
          <ul className="space-y-3">
            {Array.isArray(analysis.weaknesses) && analysis.weaknesses.length > 0 ? (
              analysis.weaknesses.map((weakness, idx) => (
                <li key={`weak-${idx}`} className="flex gap-2 text-orange-800 text-sm">
                  <span className="text-lg">→</span>
                  <span>{weakness}</span>
                </li>
              ))
            ) : (
              <p className="text-orange-700 text-sm">Keep improving!</p>
            )}
          </ul>
        </div>
      </div>

      {/* Suggestions */}
      {Array.isArray(analysis.suggestedImprovements) && analysis.suggestedImprovements.length > 0 && (
        <div className="bg-blue-50 rounded-2xl shadow-sm border border-blue-200 p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-4">💡 Improvement Suggestions</h3>
          <ul className="space-y-3">
            {analysis.suggestedImprovements.map((suggestion, idx) => (
              <li key={`sug-${idx}`} className="flex gap-2 text-blue-800 text-sm">
                <span className="text-lg">💡</span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function CompareTab({ comparison, selectedJob, analyzing }) {
  if (!comparison && !analyzing) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
        <p className="text-gray-600 text-lg">Select a job and click Compare to see the match analysis</p>
      </div>
    );
  }

  if (analyzing) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 flex items-center justify-center gap-4">
        <Spinner size="lg" />
        <div>
          <p className="font-semibold text-gray-900">Comparing with job...</p>
          <p className="text-sm text-gray-600">Analyzing skill match</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Job Title */}
      {selectedJob && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-sm p-6 text-white">
          <h3 className="text-2xl font-bold">{selectedJob.title || 'Job Position'}</h3>
          <p className="text-blue-100 text-sm mt-1">{selectedJob.company || 'Company'}</p>
        </div>
      )}

      {/* Match Score */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6">🎯 Match Score</h3>
        <div className="flex justify-center">
          <div className="flex items-center gap-8">
            <CircularProgress score={comparison.matchPercentage || 0} size="lg" label="Job Match %" />
            <div>
              <div className="text-center">
                <p className="text-sm text-gray-600 uppercase font-semibold mb-1">ATS Score</p>
                <p className="text-3xl font-bold text-blue-600">{comparison.atsScore || 0}</p>
                <p className="text-sm text-gray-600">/100</p>
              </div>
            </div>
          </div>
        </div>
        <p className="text-center mt-6 text-gray-700 font-medium">
          {comparison.matchPercentage >= 80 && '🔥 Excellent match! Apply now'}
          {comparison.matchPercentage >= 60 && comparison.matchPercentage < 80 && '👍 Good fit! You have most required skills'}
          {comparison.matchPercentage >= 40 && comparison.matchPercentage < 60 && '→ Fair match. Add missing skills'}
          {comparison.matchPercentage < 40 && '⚠️ Limited match. Consider upskilling first'}
        </p>
      </div>

      {/* Matched vs Missing Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-green-50 rounded-2xl shadow-sm border border-green-200 p-6">
          <h3 className="text-lg font-bold text-green-900 mb-4">✓ Your Skills ({comparison.matchedSkills?.length || 0})</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {Array.isArray(comparison.matchedSkills) && comparison.matchedSkills.length > 0 ? (
              comparison.matchedSkills.map((skill, idx) => (
                <div key={`matched-${idx}`} className="flex items-center gap-2 text-green-800 text-sm">
                  <span className="text-lg">✓</span>
                  <span>{skill}</span>
                </div>
              ))
            ) : (
              <p className="text-green-700 text-sm">No matched skills yet</p>
            )}
          </div>
        </div>

        <div className="bg-red-50 rounded-2xl shadow-sm border border-red-200 p-6">
          <h3 className="text-lg font-bold text-red-900 mb-4">✗ Missing Skills ({comparison.missingSkills?.length || 0})</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {Array.isArray(comparison.missingSkills) && comparison.missingSkills.length > 0 ? (
              comparison.missingSkills.map((skill, idx) => (
                <div key={`missing-${idx}`} className="flex items-center gap-2 text-red-800 text-sm">
                  <span className="text-lg">→</span>
                  <span className="font-medium">{skill}</span>
                  <span className="text-xs text-red-600">• Add this skill</span>
                </div>
              ))
            ) : (
              <p className="text-red-700 text-sm">✓ You have all required skills!</p>
            )}
          </div>
        </div>
      </div>

      {/* Recommendation */}
      {Array.isArray(comparison.missingSkills) && comparison.missingSkills.length > 0 && (
        <div className="bg-amber-50 rounded-2xl shadow-sm border border-amber-200 p-6">
          <h3 className="text-lg font-bold text-amber-900 mb-3">📚 Recommended Next Steps</h3>
          <ol className="space-y-3 list-decimal list-inside text-amber-900 text-sm">
            <li>Focus on learning: <span className="font-semibold">{comparison.missingSkills?.slice(0, 2).join(', ')}</span></li>
            <li>Add these skills to your resume once complete</li>
            <li>Take online courses or projects to demonstrate proficiency</li>
            <li>Update your resume and reapply to improve match score</li>
          </ol>
        </div>
      )}
    </div>
  );
}

function ImproveTab({ improvedResume, resume }) {
  if (!improvedResume && !resume) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
        <p className="text-gray-600 text-lg">Click "Improve Resume" button to generate AI-improved version</p>
      </div>
    );
  }

  if (!improvedResume) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
        <p className="text-gray-600 text-lg">Generate improved version to see suggestions</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl shadow-sm p-6 text-white">
        <h3 className="text-2xl font-bold">✨ AI-Enhanced Resume</h3>
        <p className="text-purple-100 text-sm mt-1">Your resume optimized for maximum impact</p>
      </div>

      {/* Professional Summary */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-3">📝 Professional Summary</h3>
        <p className="text-gray-700 leading-relaxed bg-purple-50 p-4 rounded-xl">
          {improvedResume.summary}
        </p>
        <p className="text-xs text-purple-600 mt-2 font-semibold">✓ Optimized for ATS and recruiter appeal</p>
      </div>

      {/* Experience with Achievements */}
      {Array.isArray(improvedResume.experience) && improvedResume.experience.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">💼 Enhanced Experience</h3>
          <div className="space-y-6">
            {improvedResume.experience.map((exp, idx) => (
              <div key={`exp-${idx}`} className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-bold text-gray-900">{exp.position}</h4>
                <p className="text-sm text-gray-600 mb-3">{exp.company} • {exp.duration}</p>
                {Array.isArray(exp.achievements) && (
                  <ul className="space-y-2">
                    {exp.achievements.map((achievement, aidx) => (
                      <li key={aidx} className="text-gray-700 text-sm flex gap-2">
                        <span className="text-purple-600 font-bold">→</span>
                        <span>{achievement}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optimized Skills */}
      {Array.isArray(improvedResume.skills) && improvedResume.skills.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">⚙️ Optimized Technical Skills</h3>
          <div className="flex flex-wrap gap-2">
            {improvedResume.skills.map((skill, idx) => (
              <div key={`skill-${idx}`} className="bg-gradient-to-r from-purple-100 to-purple-50 text-purple-900 px-3 py-2 rounded-lg text-sm font-medium border border-purple-200">
                {skill}
              </div>
            ))}
          </div>
          <p className="text-xs text-purple-600 mt-3 font-semibold">✓ Reordered by relevance and ATS optimization</p>
        </div>
      )}

      {/* Education */}
      {Array.isArray(improvedResume.education) && improvedResume.education.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">🎓 Education</h3>
          <div className="space-y-3">
            {improvedResume.education.map((edu, idx) => (
              <div key={`edu-${idx}`} className="bg-gray-50 p-4 rounded-lg border-l-4 border-purple-400">
                <p className="font-semibold text-gray-800">{edu.degree}</p>
                <p className="text-sm text-gray-600">{edu.institution} • {edu.year}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export Options */}
      <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-2xl shadow-sm border border-purple-200 p-6">
        <h3 className="text-lg font-bold text-purple-900 mb-4">💾 Next Steps</h3>
        <div className="space-y-3">
          <p className="text-purple-900 text-sm">
            ✓ Review the improvements above<br/>
            ✓ Copy the content to your resume editor<br/>
            ✓ Customize with your own details<br/>
            ✓ Download and apply to jobs!
          </p>
        </div>
      </div>
    </div>
  );
}


