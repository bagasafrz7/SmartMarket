import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { RoleName } from '../../types';

interface ProtectedRouteProps {
  allowedRoles?: RoleName[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, token } = useAuthStore();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role.name)) {
    // Arahkan ke rute default sesuai role
    if (user.role.name === 'KASIR') {
      return <Navigate to="/pos" replace />;
    }
    if (user.role.name === 'GUDANG') {
      return <Navigate to="/purchase-orders" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
