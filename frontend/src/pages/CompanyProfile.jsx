import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchJobs, deleteJob } from '../store/slices/jobsSlice';
import {
  createCompany,
  getMyCompany,
  updateCompany
} from '../services/companyService';
import toast from 'react-hot-toast';

export default function CompanyProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { jobs, loading: jobsLoading } = useSelector((state) => state.jobs);
  const [company, setCompany] = useState(null);
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    description: '',
    location: '',
    website: ''
  });

  useEffect(() => {
    const loadCompany = async () => {
      setLoadingCompany(true);
      try {
        const response = await getMyCompany();
        if (response.success && response.company) {
          setCompany(response.company);
          setFormData({
            name: response.company.name || '',
            logo: response.company.logo || '',
            description: response.company.description || '',
            location: response.company.location || '',
            website: response.company.website || ''
          });
          dispatch(fetchJobs({ companyId: response.company._id, page: 1, limit: 20 }));
        } else {
          setCompany(null);
        }
      } catch (error) {
        setCompany(null);
      } finally {
        setLoadingCompany(false);
      }
    };

    loadCompany();
  }, [dispatch, user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: formData.name.trim(),
      logo: formData.logo.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      website: formData.website.trim()
    };

    try {
      const response = company
        ? await updateCompany(company._id, payload)
        : await createCompany(payload);

      if (response.success) {
        toast.success(company ? 'Company updated successfully' : 'Company created successfully');
        setCompany(response.company);
        dispatch(fetchJobs({ companyId: response.company._id, page: 1, limit: 20 }));
      } else {
        toast.error(response.message || 'Unable to save company profile');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to save company profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job?')) return;

    const result = await dispatch(deleteJob(jobId));
    if (result.type === deleteJob.fulfilled.type) {
      toast.success('Job deleted successfully');
      dispatch(fetchJobs({ companyId: company._id, page: 1, limit: 20 }));
    } else {
      toast.error(result.payload || 'Could not delete job');
    }
  };

  const handleCreateJob = () => {
    navigate('/post-job');
  };

  const handleEditJob = (jobId) => {
    navigate(`/edit-job/${jobId}`);
  };

  if (loadingCompany) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Company Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Manage your company profile and the jobs posted under your company.
            </p>
          </div>
          {company && (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate(`/company/${company._id}`)}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                View Public Profile
              </button>
              <button
                onClick={handleCreateJob}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Post New Job
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-4">{company ? 'My Company' : 'Create Company'}</h2>
            <div className="space-y-4">
              {company ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    {company.logo ? (
                      <img src={company.logo} alt={company.name} className="w-16 h-16 rounded-lg object-cover" />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-blue-100 flex items-center justify-center text-blue-800 font-bold text-lg">
                        {company.name?.charAt(0) || 'C'}
                      </div>
                    )}
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{company.name}</p>
                      <p className="text-sm text-gray-500">{company.location || 'Location not set'}</p>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm">{company.description || 'No description provided yet.'}</p>
                  {company.website && (
                    <a href={company.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm">
                      {company.website}
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-gray-600">
                  Create your company profile first. Once your company exists, you can publish and manage jobs here.
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-6">{company ? 'Edit Company Profile' : 'New Company Profile'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="My Company Name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                <input
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="City, Country"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Logo URL</label>
                <input
                  name="logo"
                  value={formData.logo}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe your company"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : company ? 'Update Company' : 'Create Company'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {company && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6 gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">Jobs for {company.name}</h2>
                <p className="text-gray-500 mt-1">Manage jobs published under your company.</p>
              </div>
              <button
                onClick={handleCreateJob}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Add Job
              </button>
            </div>

            <div className="space-y-4">
              {jobsLoading ? (
                <div className="text-center py-14 text-gray-500">Loading jobs...</div>
              ) : jobs?.length === 0 ? (
                <div className="text-center py-14 text-gray-500">No jobs posted yet.</div>
              ) : (
                jobs.map((job) => (
                  <div key={job._id} className="border border-gray-200 rounded-xl p-5 flex flex-col lg:flex-row lg:justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                      <p className="text-gray-600 mt-1">{job.location}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-sm text-gray-500">
                        <span className="bg-gray-100 px-3 py-1 rounded-full">{job.jobType}</span>
                        <span className="bg-gray-100 px-3 py-1 rounded-full">{job.experienceLevel}</span>
                        {job.salary?.min && job.salary?.max && (
                          <span className="bg-gray-100 px-3 py-1 rounded-full">${job.salary.min}k - ${job.salary.max}k</span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleEditJob(job._id)}
                        className="px-4 py-2 rounded-lg bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job._id)}
                        className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
