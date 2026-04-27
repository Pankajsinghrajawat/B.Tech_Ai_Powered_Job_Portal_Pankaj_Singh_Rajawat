import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobById } from '../store/slices/jobsSlice';
import { applyForJob } from '../store/slices/applicationsSlice';
import { fetchUserResumes as fetchResumesForUser } from '../store/slices/resumesSlice';
import toast from 'react-hot-toast';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentJob: job, loading } = useSelector((state) => state.jobs);
  const { resumes } = useSelector((state) => state.resumes);
  const { user } = useSelector((state) => state.auth);
  const [applying, setApplying] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState('');

  useEffect(() => {
    if (id) {
      dispatch(fetchJobById(id));
    }
    if (user?.role === 'job_seeker') {
      dispatch(fetchResumesForUser({ limit: 100 }));
    }
  }, [dispatch, id, user]);

  const handleApply = async () => {
    if (!selectedResumeId) {
      toast.error('Please select a resume');
      return;
    }

    setApplying(true);
    const result = await dispatch(applyForJob({ jobId: id, resumeId: selectedResumeId }));
    setApplying(false);

    if (result.type === applyForJob.fulfilled.type) {
      toast.success('Applied successfully!');
      navigate('/applications');
    } else {
      toast.error('Failed to apply');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Job not found</h2>
          <button
            onClick={() => navigate('/jobs')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  const companyName = job?.company?.name || `${job?.recruiterId?.firstName || ''} ${job?.recruiterId?.lastName || ''}`.trim();
  const companyId = job?.company?._id || job?.recruiterId?._id;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-lg text-gray-600">{companyName}</p>
                {companyId && (
                  <button
                    onClick={() => navigate(`/company/${companyId}`)}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    View Company Profile
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mt-4 text-sm text-gray-500">
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                  {job.location}
                </span>
                {job.salary?.min && job.salary?.max && (
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                    ${job.salary.min}k - ${job.salary.max}k
                  </span>
                )}
                <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                  {job.jobType}
                </span>
                <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm">
                  {job.experienceLevel}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-2">Posted {new Date(job.postedAt).toLocaleDateString()}</p>
              <p className="text-sm text-gray-500">Deadline: {job.applicationDeadline ? new Date(job.applicationDeadline).toLocaleDateString() : 'N/A'}</p>
            </div>
          </div>

          {/* Apply Section */}
          {user?.role === 'job_seeker' && (
            <div className="border-t pt-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Resume</option>
                  {resumes.map((resume) => (
                    <option key={resume._id} value={resume._id}>
                      {resume.fileName}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleApply}
                  disabled={applying || !selectedResumeId}
                  className="bg-blue-600 text-white px-8 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {applying ? 'Applying...' : 'Apply Now'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Job Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Job Description</h2>
              <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
            </div>

            {/* Requirements */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Requirements</h2>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                {job.requirements?.map((req, index) => (
                  <li key={index}>{req}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Key Skills */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Key Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.keySkills?.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Job Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Job Information</h2>
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-gray-600">Location:</span>
                  <p className="text-gray-900">{job.location}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Job Type:</span>
                  <p className="text-gray-900">{job.jobType}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Experience Level:</span>
                  <p className="text-gray-900">{job.experienceLevel}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Salary:</span>
                  <p className="text-gray-900">
                    {job.salary?.min && job.salary?.max
                      ? `$${job.salary.min}k - $${job.salary.max}k`
                      : 'Not specified'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/jobs')}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    </div>
  );
}