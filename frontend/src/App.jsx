import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser } from "./store/slices/authSlice";

// Components
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Contexts
import { ThemeProvider } from "./contexts/ThemeContext";

// Pages
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import JobSearch from "./pages/JobSearch";
import JobDetails from "./pages/JobDetails";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import Applications from "./pages/Applications";
import PostJob from "./pages/PostJob";
import RecruiterJobs from "./pages/RecruiterJobs";
import CompanyProfile from "./pages/CompanyProfile";
import CompanyDetail from "./pages/CompanyDetail";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import InterviewGenerator from "./pages/InterviewGenerator";
import AdminInterviewQuestions from "./pages/AdminInterviewQuestions";
import InterviewQuestionDetail from "./pages/InterviewQuestionDetail";

export default function App() {
  const dispatch = useDispatch();

  const { isAuthenticated, loading, accessToken, user } = useSelector(
    (state) => state.auth || {}
  );

  // 🔥 Fetch user ONLY if token exists & user not loaded
  useEffect(() => {
    if (accessToken && !user) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, accessToken, user]);

  // 🔥 Global Loader (prevents blank screen)
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <h1 className="text-xl font-semibold">Loading...</h1>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <Routes>

        {/* ✅ HOME PAGE - LANDING PAGE FOR ALL */}
        <Route path="/" element={!isAuthenticated ? <Home /> : <Navigate to="/dashboard" replace />} />

        {/* ✅ PUBLIC ROUTES - LOGIN & SIGNUP */}
        <Route
          path="/login"
          element={
            !isAuthenticated ? <Login /> : <Navigate to="/dashboard" replace />
          }
        />

        <Route
          path="/signup"
          element={
            !isAuthenticated ? <SignUp /> : <Navigate to="/dashboard" replace />
          }
        />

        {/* ✅ PROTECTED ROUTES */}
        <Route element={<Layout />}>

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Job Seeker */}
        <Route
          path="/jobs"
          element={
            <ProtectedRoute requiredRole="job_seeker">
              <JobSearch />
            </ProtectedRoute>
          }
        />

        <Route
          path="/jobs/:id"
          element={
            <ProtectedRoute requiredRole="job_seeker">
              <JobDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/resume"
          element={
            <ProtectedRoute requiredRole="job_seeker">
              <ResumeAnalyzer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/applications"
          element={
            <ProtectedRoute requiredRole="job_seeker">
              <Applications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/interview-questions"
          element={
            <ProtectedRoute>
              <InterviewGenerator />
            </ProtectedRoute>
          }
        />

        <Route
          path="/interview-questions/:id"
          element={
            <ProtectedRoute>
              <InterviewQuestionDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Recruiter */}
        <Route
          path="/post-job"
          element={
            <ProtectedRoute requiredRole="recruiter">
              <PostJob />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-job/:id"
          element={
            <ProtectedRoute requiredRole="recruiter">
              <PostJob />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-jobs"
          element={
            <ProtectedRoute requiredRole="recruiter">
              <RecruiterJobs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company-profile"
          element={
            <ProtectedRoute requiredRole="recruiter">
              <CompanyProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company/:id"
          element={
            <ProtectedRoute>
              <CompanyDetail />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/interview-questions"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminInterviewQuestions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/jobs"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/applications"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

      </Route>

      {/* ✅ CATCH-ALL - Redirect unknown routes to home */}
      <Route path="*" element={!isAuthenticated ? <Navigate to="/" replace /> : <Navigate to="/dashboard" replace />} />

    </Routes>
    </ThemeProvider>
  );
}