import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  // ⛔ WAIT until user loads
  if (loading) {
    return <h1>Loading...</h1>;
  }

  // ❌ Not logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // ⛔ user not loaded yet (IMPORTANT FIX)
  if (!user) {
    return <h1>Loading user...</h1>;
  }

  // ❌ Role mismatch
  if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return children;
}