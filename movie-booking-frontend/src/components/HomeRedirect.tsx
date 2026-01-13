import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

const HomeRedirect: React.FC = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/movies" replace />;
  }

  return <Navigate to="/login" replace />;
};

export default HomeRedirect;
