import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createJob, fetchJobById, updateJob } from '../store/slices/jobsSlice';
import { useNavigate, useParams } from 'react-router-dom';
import { unwrapResult } from '@reduxjs/toolkit';
import { getMyCompany } from '../services/companyService';
import toast from 'react-hot-toast';

export default function PostJob() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id: jobId } = useParams();
  const { loading, currentJob } = useSelector((state) => state.jobs || {});
  const { user } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    keySkills: '',
    location: '',
    jobType: 'full-time',
    experienceLevel: 'mid',
    salary: { min: 0, max: 0, currency: 'INR' },
    applicationDeadline: ''
  });

  const [hasCompany, setHasCompany] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith('salary.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        salary: {
          ...prev.salary,
          [field]: field === 'currency' ? value : Number(value)
        }
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const response = await getMyCompany();
        setHasCompany(response.success && !!response.company);
      } catch {
        setHasCompany(false);
      }
    };

    const loadJob = async () => {
      if (jobId) {
        await dispatch(fetchJobById(jobId));
      }
    };

    loadCompany();
    loadJob();
  }, [dispatch, jobId]);

  useEffect(() => {
    if (jobId && currentJob) {
      setFormData({
        title: currentJob.title || '',
        description: currentJob.description || '',
        requirements: currentJob.requirements?.join('\n') || '',
        keySkills: currentJob.keySkills?.join(', ') || '',
        location: currentJob.location || '',
        jobType: currentJob.jobType || 'full-time',
        experienceLevel: currentJob.experienceLevel || 'mid',
        salary: {
          min: currentJob.salary?.min || 0,
          max: currentJob.salary?.max || 0,
          currency: currentJob.salary?.currency || 'INR'
        },
        applicationDeadline: currentJob.applicationDeadline
          ? currentJob.applicationDeadline.split('T')[0]
          : ''
      });
    }
  }, [currentJob, jobId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.location) {
      toast.error('Please fill all required fields');
      return;
    }

    const jobData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      jobType: formData.jobType,
      experienceLevel: formData.experienceLevel,
      salary: {
        min: Number(formData.salary.min) || 0,
        max: Number(formData.salary.max) || 0,
        currency: formData.salary.currency || 'INR'
      },
      applicationDeadline: formData.applicationDeadline || null,
      requirements: formData.requirements
        ? formData.requirements.split('\n').map((r) => r.trim()).filter(Boolean)
        : [],
      keySkills: formData.keySkills
        ? formData.keySkills.split(',').map((s) => s.trim()).filter(Boolean)
        : []
    };

    try {
      const resultAction = jobId
        ? await dispatch(updateJob({ jobId, data: jobData }))
        : await dispatch(createJob(jobData));

      unwrapResult(resultAction);
      toast.success(jobId ? 'Job updated successfully!' : 'Job posted successfully!');
      navigate('/company-profile');
    } catch (err) {
      toast.error(err?.message || 'Failed to save job');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white shadow-xl rounded-2xl w-full max-w-2xl p-8">

        <h1 className="text-3xl font-semibold text-gray-800 mb-6 text-center">
          {jobId ? 'Edit Job' : 'Post a New Job'}
        </h1>

        {!hasCompany && !jobId && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 p-4 rounded-lg mb-6">
            ⚠️ Create a company profile before posting a job.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <input
            name="title"
            placeholder="Job Title *"
            value={formData.title}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <textarea
            name="description"
            placeholder="Job Description *"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 h-28 focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <textarea
            name="requirements"
            placeholder="Requirements (one per line)"
            value={formData.requirements}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 h-24 focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <input
            name="keySkills"
            placeholder="Skills (comma separated)"
            value={formData.keySkills}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <input
            name="location"
            placeholder="Location *"
            value={formData.location}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <div className="grid grid-cols-2 gap-4">
            <select
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="full-time">Full Time</option>
              <option value="part-time">Part Time</option>
            </select>

            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="entry">Entry</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-600 mb-1 block">Salary Range</label>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="number"
                name="salary.min"
                value={formData.salary.min}
                onChange={handleChange}
                placeholder="Min"
                className="border rounded-lg px-3 py-2"
              />
              <input
                type="number"
                name="salary.max"
                value={formData.salary.max}
                onChange={handleChange}
                placeholder="Max"
                className="border rounded-lg px-3 py-2"
              />
              <select
                name="salary.currency"
                value={formData.salary.currency}
                onChange={handleChange}
                className="border rounded-lg px-3 py-2"
              >
                <option>INR</option>
                <option>USD</option>
              </select>
            </div>
          </div>

          <input
            type="date"
            name="applicationDeadline"
            value={formData.applicationDeadline}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            disabled={!hasCompany && !jobId}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {loading
              ? jobId
                ? 'Saving...'
                : 'Posting...'
              : jobId
              ? 'Save Job'
              : 'Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
}