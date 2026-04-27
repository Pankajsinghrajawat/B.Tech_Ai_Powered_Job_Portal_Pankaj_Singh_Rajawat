import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs } from '../store/slices/jobsSlice';
import { fetchApplications, updateApplicationStatus } from '../store/slices/applicationsSlice';
import toast from 'react-hot-toast';

export default function RecruiterJobs() {
  const dispatch = useDispatch();
  const { jobs, loading: jobsLoading } = useSelector((state) => state.jobs);
  const { applications, loading: appsLoading } = useSelector((state) => state.applications);
  const { user } = useSelector((state) => state.auth);
  const [expandedJob, setExpandedJob] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  useEffect(() => {
    if (user?.role === 'recruiter') {
      dispatch(fetchJobs({ recruiterId: user._id }));
      dispatch(fetchApplications());
    }
  }, [dispatch, user]);

  const handleStatusUpdate = async (applicationId, newStatus) => {
    setUpdatingStatus(applicationId);
    const result = await dispatch(updateApplicationStatus({ id: applicationId, status: newStatus }));
    setUpdatingStatus(null);

    if (result.type === updateApplicationStatus.fulfilled.type) {
      toast.success('Status updated successfully');
    } else {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    // Note: This would need a deleteJob action in jobsSlice
    toast.error('Delete job functionality not implemented yet');
  };

  const toggleJobStatus = async (jobId, currentStatus) => {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    // Note: This would need an updateJobStatus action
    toast.error('Toggle job status not implemented yet');
  };

  const getJobApplications = (jobId) => {
    return applications.filter(app => app.jobId === jobId || app.jobId?._id === jobId);
  };

  if (jobsLoading || appsLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Jobs</h1>

        <div className="space-y-6">
          {jobs.map((job) => (
            <div key={job._id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              {/* Job Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h2>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                        {job.location}
                      </span>
                      <span className={`px-2 py-1 rounded text-sm ${
                        job.status === 'open'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {job.status}
                      </span>
                      <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">
                        {getJobApplications(job._id).length} applicants
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      Posted on {new Date(job.postedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => toggleJobStatus(job._id, job.status)}
                      className={`px-4 py-2 rounded text-sm font-medium ${
                        job.status === 'open'
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {job.status === 'open' ? 'Close Job' : 'Reopen Job'}
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job._id)}
                      className="px-4 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              {/* Applicants Section */}
              <div className="p-6">
                <button
                  onClick={() => setExpandedJob(expandedJob === job._id ? null : job._id)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <span className="text-lg font-medium text-gray-900">
                    Applicants ({getJobApplications(job._id).length})
                  </span>
                  <svg
                    className={`w-5 h-5 transform transition-transform ${
                      expandedJob === job._id ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {expandedJob === job._id && (
                  <div className="mt-4 space-y-4">
                    {getJobApplications(job._id).map((application) => (
                      <div key={application._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900">
                              {application.jobSeekerId?.firstName} {application.jobSeekerId?.lastName}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">{application.jobSeekerId?.email}</p>
                            <div className="flex items-center gap-4 text-sm">
                              <a
                                href={application.resumeId?.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800"
                              >
                                View Resume
                              </a>
                              <span className="text-gray-500">
                                Applied on {new Date(application.appliedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <select
                              value={application.status}
                              onChange={(e) => handleStatusUpdate(application._id, e.target.value)}
                              disabled={updatingStatus === application._id}
                              className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="applied">Applied</option>
                              <option value="shortlisted">Shortlisted</option>
                              <option value="rejected">Rejected</option>
                              <option value="interviewed">Interviewed</option>
                              <option value="offered">Offered</option>
                              <option value="hired">Hired</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                    {getJobApplications(job._id).length === 0 && (
                      <p className="text-gray-500 text-center py-4">No applicants yet</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {jobs.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs posted yet</h3>
              <p className="text-gray-600">Start by posting your first job.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}