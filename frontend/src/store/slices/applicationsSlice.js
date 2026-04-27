import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../services/api/client';

// Applications Thunks
export const applyForJob = createAsyncThunk(
  'applications/applyForJob',
  async ({ jobId, resumeId }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(`/applications`, { jobId, resumeId });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to apply');
    }
  }
);

export const fetchApplications = createAsyncThunk(
  'applications/fetchApplications',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const response = await apiClient.get(`/applications?${params.toString()}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch applications');
    }
  }
);

export const fetchApplicationById = createAsyncThunk(
  'applications/fetchApplicationById',
  async (applicationId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/applications/${applicationId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch application');
    }
  }
);

export const updateApplicationStatus = createAsyncThunk(
  'applications/updateApplicationStatus',
  async ({ applicationId, status }, { rejectWithValue }) => {
    try {
      const response = await apiClient.put(`/applications/${applicationId}/status`, { status });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update status');
    }
  }
);

export const withdrawApplication = createAsyncThunk(
  'applications/withdrawApplication',
  async (applicationId, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/applications/${applicationId}`);
      return applicationId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to withdraw');
    }
  }
);

export const fetchJobApplications = createAsyncThunk(
  'applications/fetchJobApplications',
  async ({ jobId, filters = {} }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const response = await apiClient.get(`/applications/job/${jobId}?${params.toString()}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch job applications');
    }
  }
);

const initialState = {
  applications: [],
  currentApplication: null,
  jobApplications: [],
  loading: false,
  error: null,
  pagination: { page: 1, limit: 10, total: 0 }
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // Apply For Job
    builder
      .addCase(applyForJob.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applyForJob.fulfilled, (state, action) => {
        state.loading = false;
        state.applications.unshift(action.payload);
      })
      .addCase(applyForJob.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Applications
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.applications = action.payload.applications;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Application By ID
    builder
      .addCase(fetchApplicationById.fulfilled, (state, action) => {
        state.currentApplication = action.payload;
      });

    // Update Application Status
    builder
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        const index = state.applications.findIndex(a => a._id === action.payload._id);
        if (index !== -1) state.applications[index] = action.payload;
        if (state.currentApplication?._id === action.payload._id) state.currentApplication = action.payload;
      });

    // Withdraw Application
    builder
      .addCase(withdrawApplication.fulfilled, (state, action) => {
        state.applications = state.applications.filter(a => a._id !== action.payload);
      });

    // Fetch Job Applications
    builder
      .addCase(fetchJobApplications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchJobApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.jobApplications = action.payload.applications;
        state.pagination = action.payload.pagination;
      });
  }
});

export const { clearError } = applicationsSlice.actions;
export default applicationsSlice.reducer;
