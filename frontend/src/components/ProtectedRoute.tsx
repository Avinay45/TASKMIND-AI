import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
          <div className="absolute w-6 h-6 border-4 border-brand-400/10 border-b-brand-400 rounded-full animate-spin duration-1000"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login while saving the attempted location in route state
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
