import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../services/api/client";

// ==============================
// ✅ REGISTER
// ==============================
export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await apiClient.post(`/auth/register`, userData);

      if (res.data.tokens) {
        localStorage.setItem("accessToken", res.data.tokens.accessToken);
        localStorage.setItem("refreshToken", res.data.tokens.refreshToken);
      }

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Registration failed"
      );
    }
  }
);

// ==============================
// ✅ LOGIN
// ==============================
export const loginUser = createAsyncThunk(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiClient.post(`/auth/login`, data);

      if (res.data.tokens) {
        localStorage.setItem("accessToken", res.data.tokens.accessToken);
        localStorage.setItem("refreshToken", res.data.tokens.refreshToken);
      }

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Login failed"
      );
    }
  }
);

// ==============================
// ✅ GET CURRENT USER (FIXED)
// ==============================
export const getCurrentUser = createAsyncThunk(
  "auth/me",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        return rejectWithValue("No token found");
      }

      const res = await apiClient.get(`/auth/me`);
      return res.data.user || res.data;
    } catch (err) {
      console.error("Auth Error:", err.response);
      localStorage.clear();
      return rejectWithValue(
        err.response?.data?.message || "Session expired"
      );
    }
  }
);

// ==============================
// ✅ LOGOUT
// ==============================
export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { dispatch }) => {
    const token = localStorage.getItem("accessToken");

    dispatch(logout());

    try {
      if (token) {
        await apiClient.post(`/auth/logout`, {});
      }
    } catch (err) {
      console.log("Logout API error:", err.message);
    }
  }
);

// ==============================
// ✅ SLICE
// ==============================
const initialState = {
  user: null,
  loading: false,
  error: null,
  isAuthenticated: !!localStorage.getItem("accessToken"),
  accessToken: localStorage.getItem("accessToken"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.accessToken = null;

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // LOGIN
      .addCase(loginUser.pending, (s) => {
        s.loading = true;
      })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload.user;
        s.isAuthenticated = true;
        s.accessToken = a.payload.tokens?.accessToken;
      })
      .addCase(loginUser.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })

      // REGISTER
      .addCase(registerUser.fulfilled, (s, a) => {
        s.user = a.payload.user;
        s.isAuthenticated = true;
      })

      // GET USER
      .addCase(getCurrentUser.pending, (s) => {
        s.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload;
        s.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (s) => {
        s.loading = false;
        s.user = null;
        s.isAuthenticated = false;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;