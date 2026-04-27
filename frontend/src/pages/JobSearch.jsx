import React from 'react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs, fetchJobById } from '../store/slices/jobsSlice';
import { applyForJob } from '../store/slices/applicationsSlice';
import { fetchUserResumes as fetchResumesForUser } from '../store/slices/resumesSlice';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function JobSearch() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { jobs, pagination, loading } = useSelector((state) => state.jobs);
  const { resumes } = useSelector((state) => state.resumes);
  const { user } = useSelector((state) => state.auth);
  const [filters, setFilters] = useState({ search: '', location: '', jobType: '', experienceLevel: '' });
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('');

  const handleViewCompanyProfile = () => {
    if (selectedJob?.recruiterId?._id) {
      navigate(`/company/${selectedJob.recruiterId._id}`);
    } else {
      toast.error('Company profile unavailable');
    }
  };

  useEffect(() => {
    if (user?.role === 'job_seeker') {
      dispatch(fetchResumesForUser({ limit: 100 }));
    }
  }, [dispatch, user]);

  useEffect(() => {
    dispatch(fetchJobs({ ...filters, page: 1, limit: 10 }));
  }, [dispatch, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleApply = async () => {
    if (!selectedResumeId) {
      toast.error('Please select a resume');
      return;
    }

    const result = await dispatch(applyForJob({ jobId: selectedJob._id, resumeId: selectedResumeId }));
    if (result.type === applyForJob.fulfilled.type) {
      toast.success('Applied successfully!');
      setApplyingJobId(null);
      setSelectedJob(null);
    } else {
      toast.error('Failed to apply');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Search Jobs</h1>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            name="search"
            placeholder="Search jobs..."
            value={filters.search}
            onChange={handleFilterChange}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="text"
            name="location"
            placeholder="Location"
            value={filters.location}
            onChange={handleFilterChange}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          />
          <select
            name="jobType"
            value={filters.jobType}
            onChange={handleFilterChange}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Types</option>
            <option value="full-time">Full Time</option>
            <option value="part-time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
          <select
            name="experienceLevel"
            value={filters.experienceLevel}
            onChange={handleFilterChange}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Levels</option>
            <option value="entry">Entry</option>
            <option value="mid">Mid</option>
            <option value="senior">Senior</option>
            <option value="executive">Executive</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading jobs...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Jobs List */}
          <div className="lg:col-span-2">
            {jobs.length === 0 ? (
              <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
                No jobs found
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div
                    key={job._id}
                    onClick={() => setSelectedJob(job)}
                    className={`bg-white p-6 rounded-lg shadow cursor-pointer transition hover:shadow-lg ${
                      selectedJob?._id === job._id ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {job.company?.logo ? (
                        <img src={job.company.logo} alt={job.company.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                          {job.company?.name?.charAt(0) || 'C'}
                        </div>
                      )}
                      <div>
                        <h3 className="text-xl font-semibold text-gray-800">{job.title}</h3>
                        <p className="text-gray-600 text-sm">{job.company?.name || 'Company'}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2 text-sm text-gray-500">
                      <span>📍 {job.location}</span>
                      <span>💼 {job.jobType}</span>
                      <span>📊 {job.experienceLevel}</span>
                    </div>
                    {job.salary && (
                      <p className="text-green-600 font-semibold mt-2">
                        ${job.salary.min}k - ${job.salary.max}k
                      </p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded">{job.applicationCount} applications</span>
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded">{job.viewCount} views</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.total > pagination.limit && (
              <div className="mt-6 text-center text-gray-600 text-sm">
                Showing {jobs.length} of {pagination.total} jobs
              </div>
            )}
          </div>

          {/* Job Details */}
          {selectedJob && (
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">{selectedJob.title}</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h4 className="font-semibold text-gray-700">Company</h4>
                    {selectedJob?.recruiterId?._id && (
                      <button
                        onClick={handleViewCompanyProfile}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        View Profile
                      </button>
                    )}
                  </div>
                  <p className="text-gray-600">{selectedJob.company?.name}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Location</h4>
                  <p className="text-gray-600">{selectedJob.location}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Salary</h4>
                  <p className="text-gray-600">${selectedJob.salary?.min}k - ${selectedJob.salary?.max}k</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Job Type</h4>
                  <p className="text-gray-600 capitalize">{selectedJob.jobType}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Experience Level</h4>
                  <p className="text-gray-600 capitalize">{selectedJob.experienceLevel}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Description</h4>
                  <p className="text-gray-600 text-sm">{selectedJob.description}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Requirements</h4>
                  <ul className="text-gray-600 text-sm list-disc pl-5">
                    {selectedJob.requirements?.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Key Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.keySkills?.map((skill, idx) => (
                      <span key={idx} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {user?.role === 'job_seeker' && applyingJobId !== selectedJob._id && (
                  <button
                    onClick={() => setApplyingJobId(selectedJob._id)}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Apply Now
                  </button>
                )}

                {applyingJobId === selectedJob._id && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Resume</label>
                    <select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3"
                    >
                      <option value="">Choose a resume...</option>
                      {resumes.map((resume) => (
                        <option key={resume._id} value={resume._id}>
                          {resume.fileName}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <button
                        onClick={handleApply}
                        className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
                      >
                        Confirm Apply
                      </button>
                      <button
                        onClick={() => setApplyingJobId(null)}
                        className="flex-1 bg-gray-400 text-white py-2 rounded-lg hover:bg-gray-500 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
