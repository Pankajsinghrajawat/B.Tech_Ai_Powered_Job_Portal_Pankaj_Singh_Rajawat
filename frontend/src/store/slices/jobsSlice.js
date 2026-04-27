import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5003/api';

// 🔥 SAFE AUTH HEADER
const getAuthHeader = () => {
  const token = localStorage.getItem('accessToken');

  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    }
  };
};

// ============================
// ✅ CREATE JOB
// ============================
export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${API_BASE}/jobs`, jobData, getAuthHeader());
      return res.data;
    } catch (err) {
      console.error("CREATE JOB ERROR:", err.response?.data);
      return rejectWithValue(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to create job'
      );
    }
  }
);

// ============================
// ✅ FETCH ALL JOBS
// ============================
export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await axios.get(`${API_BASE}/jobs?${params}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch jobs');
    }
  }
);

// ============================
// ✅ FETCH JOB BY ID
// ============================
export const fetchJobById = createAsyncThunk(
  'jobs/fetchJobById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${API_BASE}/jobs/${id}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch job');
    }
  }
);

// ============================
// ✅ UPDATE JOB
// ============================
export const updateJob = createAsyncThunk(
  'jobs/updateJob',
  async ({ jobId, data }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${API_BASE}/jobs/${jobId}`, data, getAuthHeader());
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update job');
    }
  }
);

// ============================
// ✅ DELETE JOB
// ============================
export const deleteJob = createAsyncThunk(
  'jobs/deleteJob',
  async (jobId, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_BASE}/jobs/${jobId}`, getAuthHeader());
      return jobId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete job');
    }
  }
);

// ============================
// ✅ FETCH RECRUITER JOBS
// ============================
export const fetchRecruiterJobs = createAsyncThunk(
  'jobs/fetchRecruiterJobs',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await axios.get(
        `${API_BASE}/jobs/recruiter/jobs?${params}`,
        getAuthHeader()
      );
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch recruiter jobs');
    }
  }
);

// ============================
// 🧠 SLICE
// ============================
const jobsSlice = createSlice({
  name: 'jobs',
  initialState: {
    jobs: [],
    recruiterJobs: [],
    currentJob: null,
    loading: false,
    error: null,
    pagination: {}
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder

      // 🔥 CREATE JOB
      .addCase(createJob.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.loading = false;
        state.recruiterJobs.unshift(action.payload);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 🔥 FETCH JOBS
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.jobs = action.payload.jobs || [];
        state.pagination = action.payload.pagination || {};
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 🔥 FETCH JOB BY ID
      .addCase(fetchJobById.fulfilled, (state, action) => {
        state.currentJob = action.payload;
      })

      // 🔥 UPDATE JOB
      .addCase(updateJob.fulfilled, (state, action) => {
        const i = state.recruiterJobs.findIndex(j => j._id === action.payload._id);
        if (i !== -1) state.recruiterJobs[i] = action.payload;
      })

      // 🔥 DELETE JOB
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.recruiterJobs = state.recruiterJobs.filter(j => j._id !== action.payload);
      })

      // 🔥 RECRUITER JOBS
      .addCase(fetchRecruiterJobs.fulfilled, (state, action) => {
        state.recruiterJobs = action.payload.jobs || [];
        state.pagination = action.payload.pagination || {};
      });
  }
});

export const { clearError } = jobsSlice.actions;
export default jobsSlice.reducer;