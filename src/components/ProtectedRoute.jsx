import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getUser } from '../utils/storage';

export function ProtectedRoute() {
  const user = getUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

export function PublicRoute() {
  const user = getUser();
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }
  return <Outlet />;
}

export function AdminRoute() {
  const user = getUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
