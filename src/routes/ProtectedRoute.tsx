import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import type { Role } from "../types";
import { BrandLoadingScreen } from "../components/brand";

interface ProtectedRouteProps {
  allowedRoles?: Role[];
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  redirectTo,
}) => {
  const { user, role, authReady } = useApp();
  const location = useLocation();

  if (!authReady) {
    return (
      <BrandLoadingScreen
        message="Memeriksa sesi akun CoffeeVerse Elite..."
        fullHeight={false}
      />
    );
  }

  const requiresAdmin = allowedRoles?.includes("admin") && !allowedRoles.includes("customer");

  if (!user) {
    const fallback = redirectTo || (requiresAdmin ? "/admin-login" : "/login");
    return <Navigate to={fallback} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallback = redirectTo || (requiresAdmin ? "/admin-login" : "/customer/orders");
    return <Navigate to={fallback} state={{ from: location }} replace />;
  }

  return <Outlet />;
};
