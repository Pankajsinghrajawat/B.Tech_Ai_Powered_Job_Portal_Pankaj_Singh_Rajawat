import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchApplications, updateApplicationStatus, withdrawApplication } from '../store/slices/applicationsSlice';
import toast from 'react-hot-toast';

export default function Applications() {
  const dispatch = useDispatch();
  const { applications, loading } = useSelector((state) => state.applications);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchApplications({ limit: 50 }));
  }, [dispatch]);

  const handleStatusUpdate = async (applicationId, newStatus) => {
    const result = await dispatch(updateApplicationStatus({ applicationId, status: newStatus }));
    if (result.type === updateApplicationStatus.fulfilled.type) {
      toast.success(`Status updated to ${newStatus}`);
    } else {
      toast.error('Failed to update status');
    }
  };

  const handleWithdraw = async (applicationId) => {
    if (confirm('Are you sure you want to withdraw this application?')) {
      const result = await dispatch(withdrawApplication(applicationId));
      if (result.type === withdrawApplication.fulfilled.type) {
        toast.success('Application withdrawn');
      } else {
        toast.error('Failed to withdraw');
      }
    }
  };

  const statusColors = {
    applied: 'bg-blue-100 text-blue-800',
    shortlisted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    interviewed: 'bg-purple-100 text-purple-800',
    offered: 'bg-yellow-100 text-yellow-800',
    hired: 'bg-green-100 text-green-800'
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        {user?.role === 'recruiter' ? 'Applicants' : 'My Applications'}
      </h1>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : applications.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
          No applications found
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  {user?.role !== 'recruiter' && <th className="px-6 py-3 text-left text-sm font-semibold">Job Title</th>}
                  {user?.role === 'recruiter' && <th className="px-6 py-3 text-left text-sm font-semibold">Candidate</th>}
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  {user?.role === 'recruiter' && <th className="px-6 py-3 text-left text-sm font-semibold">ATS Score</th>}
                  {user?.role !== 'recruiter' && <th className="px-6 py-3 text-left text-sm font-semibold">Match %</th>}
                  <th className="px-6 py-3 text-left text-sm font-semibold">Applied On</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id} className="border-t hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      {user?.role !== 'recruiter' ? (
                        <Link to={`/jobs/${app.jobId?._id}`} className="text-blue-600 hover:text-blue-800 hover:underline">
                          {app.jobId?.title}
                        </Link>
                      ) : (
                        app.jobSeekerId?.firstName + ' ' + app.jobSeekerId?.lastName
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[app.status]}`}>
                        {app.status}
                      </span>
                    </td>
                    {user?.role === 'recruiter' && (
                      <td className="px-6 py-4 text-sm font-semibold text-blue-600">{app.atsScore}/100</td>
                    )}
                    {user?.role !== 'recruiter' && (
                      <td className="px-6 py-4 text-sm font-semibold text-green-600">{app.matchPercentage || app.atsScore || 0}%</td>
                    )}
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {user?.role === 'recruiter' ? (
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                          className="px-2 py-1 border border-gray-300 rounded text-sm"
                      
                        >
                          <option value="applied">Applied</option>
                          <option value="shortlisted">Shortlist</option>
                          <option value="rejected">Reject</option>
                          <option value="interviewed">Interview</option>
                          <option value="offered">Offer</option>
                          <option value="hired">Hire</option>
                        </select>
                      ) : (
                        <button
                          onClick={() => handleWithdraw(app._id)}
                          disabled={['rejected', 'hired'].includes(app.status)}
                          className="text-red-600 hover:text-red-800 disabled:text-gray-400 text-sm"
                        >
                          Withdraw
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
