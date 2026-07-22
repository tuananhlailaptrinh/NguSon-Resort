import React from "react";
import { Navigate } from "react-router-dom";
import { getAuthToken, getUserRole } from "../api";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = getAuthToken();
  const userRole = getUserRole();

  if (!token) {
    // Not logged in -> Redirect to login page
    return <Navigate to="/dang-nhap" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole?.toUpperCase())) {
    // Logged in but not allowed -> Redirect to login page to allow switching account
    return <Navigate to="/dang-nhap" replace />;
  }

  return children;
}
