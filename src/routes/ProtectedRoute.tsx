import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import type { Role } from "../types";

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
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Memeriksa sesi akun...
          </p>
        </div>
      </div>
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
