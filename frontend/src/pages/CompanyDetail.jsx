import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import apiClient from '../services/api/client';
import { fetchJobs } from '../store/slices/jobsSlice';
import toast from 'react-hot-toast';

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { jobs, loading } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  const [company, setCompany] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const response = await apiClient.get(`/users/${id}`);
        setCompany(response.data.user);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load company profile');
      }
    };

    loadCompany();
    dispatch(fetchJobs({ companyId: id, page: 1, limit: 20 }));
  }, [dispatch, id]);

  const handleViewJob = (jobId) => {
    navigate(`/jobs/${jobId}`);
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">{error}</h2>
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

  if (!company) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              {company.companyLogo ? (
                <img
                  src={company.companyLogo}
                  alt={company.companyName}
                  className="w-24 h-24 rounded-xl object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 text-xl font-semibold">
                  {company.companyName?.charAt(0) || 'C'}
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{company.companyName || `${company.firstName} ${company.lastName}`}</h1>
                <p className="text-gray-600 mt-2">{company.companyDescription || 'No company description available.'}</p>
                {company.companyWebsite && (
                  <a
                    href={company.companyWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline mt-2 inline-block"
                  >
                    {company.companyWebsite}
                  </a>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate('/jobs')}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Back to Jobs
              </button>
              {user?._id === id && (
                <button
                  onClick={() => navigate(`/company-profile`)}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  Edit Your Profile
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Jobs posted by this company</h2>
            <span className="text-sm text-gray-500">{jobs.length} jobs</span>
          </div>

          {loading ? (
            <div className="text-center py-10 text-gray-500">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-10 text-gray-500">No jobs found for this company.</div>
          ) : (
            <div className="grid gap-4">
              {jobs.map((job) => (
                <div key={job._id} className="border border-gray-200 rounded-xl p-5 hover:shadow-sm transition">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                      <p className="text-gray-600 mt-1">{job.location}</p>
                    </div>
                    <button
                      onClick={() => handleViewJob(job._id)}
                      className="text-blue-600 hover:underline"
                    >
                      View Job
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-sm text-gray-600">
                    <span className="bg-gray-100 px-3 py-1 rounded-full">{job.jobType}</span>
                    <span className="bg-gray-100 px-3 py-1 rounded-full">{job.experienceLevel}</span>
                    {job.salary?.min && job.salary?.max && (
                      <span className="bg-gray-100 px-3 py-1 rounded-full">${job.salary.min}k - ${job.salary.max}k</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
