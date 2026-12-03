import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { RoleName } from '../../types';
import { getUserRole } from '../../utils/format';

interface ProtectedRouteProps {
  allowedRoles?: RoleName[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, token } = useAuthStore();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const role = getUserRole(user);

  if (allowedRoles && !allowedRoles.includes(role as RoleName)) {
    // Arahkan ke rute default sesuai role
    if (role === 'KASIR') {
      return <Navigate to="/pos" replace />;
    }
    if (role === 'GUDANG') {
      return <Navigate to="/purchase-orders" replace />;
    }
    if (role === 'ADMIN') {
      return <Navigate to="/dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

