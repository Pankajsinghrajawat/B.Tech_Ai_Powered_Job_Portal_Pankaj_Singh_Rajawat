import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5003/api";

// ✅ Auth Header
const getAuthHeader = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  },
});

// ==============================
// ✅ Upload Resume
// ==============================
export const uploadResume = createAsyncThunk(
  "resumes/uploadResume",
  async (fileOrFormData, { rejectWithValue }) => {
    try {
      const formData = fileOrFormData instanceof FormData ? fileOrFormData : new FormData();
      if (!(fileOrFormData instanceof FormData)) {
        formData.append("resume", fileOrFormData);
      }

      const token = localStorage.getItem("accessToken");
      if (!token) {
        return rejectWithValue("No authentication token found. Please log in.");
      }

      const res = await axios.post(
        `${API_BASE}/resumes/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // Don't set Content-Type header for FormData; axios will set it with boundary
          }
        }
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || `Upload failed: ${err.message}`
      );
    }
  }
);

// ==============================
// ✅ Fetch Resumes (FIXED)
// ==============================
export const fetchUserResumes = createAsyncThunk(
  "resumes/fetchUserResumes",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        return rejectWithValue("No authentication token found. Please log in.");
      }

      const res = await axios.get(
        `${API_BASE}/resumes`,
        getAuthHeader()
      );

      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Fetch failed";
      return rejectWithValue(`Fetch resumes failed: ${errorMsg}`);
    }
  }
);

// ==============================
// ✅ Analyze Resume
// ==============================
export const analyzeResume = createAsyncThunk(
  "resumes/analyzeResume",
  async (resumeId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        return rejectWithValue("No authentication token found. Please log in.");
      }

      if (!resumeId) {
        return rejectWithValue("Resume ID is required.");
      }

      const res = await axios.post(
        `${API_BASE}/analysis/analyze`,
        { resumeId },
        getAuthHeader()
      );

      return res.data.analysis || res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Analyze failed";
      return rejectWithValue(`Analyze failed: ${errorMsg}`);
    }
  }
);

// ==============================
// ✅ Compare Resume
// ==============================
export const compareResumeWithJob = createAsyncThunk(
  "resumes/compareResumeWithJob",
  async ({ resumeId, jobId }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        return rejectWithValue("No authentication token found. Please log in.");
      }

      if (!resumeId || !jobId) {
        return rejectWithValue("Resume ID and Job ID are required.");
      }

      const res = await axios.post(
        `${API_BASE}/analysis/compare`,
        { resumeId, jobId },
        getAuthHeader()
      );

      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Compare failed";
      return rejectWithValue(`Compare failed: ${errorMsg}`);
    }
  }
);

// ==============================
// ✅ SLICE
// ==============================
const resumesSlice = createSlice({
  name: "resumes",
  initialState: {
    resumes: [],
    analysis: null,
    comparison: null,
    loading: false,
    analyzing: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      // Upload
      .addCase(uploadResume.fulfilled, (state, action) => {
        const resume = {
          _id: action.payload._id,
          fileName: action.payload.fileName,
          fileType: action.payload.fileType,
          uploadedAt: action.payload.uploadedAt,
          parsedData: action.payload.parsedData,
          extractedText: action.payload.extractedText
        };
        state.resumes.unshift(resume);
      })

      // Fetch (🔥 FIXED)
      .addCase(fetchUserResumes.fulfilled, (state, action) => {
        state.resumes = Array.isArray(action.payload)
          ? action.payload
          : action.payload.resumes || [];
      })

      // Analyze
      .addCase(analyzeResume.pending, (s) => {
        s.analyzing = true;
      })
      .addCase(analyzeResume.fulfilled, (s, a) => {
        s.analyzing = false;
        s.analysis = a.payload;
      })
      .addCase(analyzeResume.rejected, (s, a) => {
        s.analyzing = false;
        s.error = a.payload;
      })

      // Compare
      .addCase(compareResumeWithJob.fulfilled, (s, a) => {
        s.comparison = a.payload;
      });
  },
});

export default resumesSlice.reducer;