import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminUsersPage: React.FC = () => (
  <AdminDashboardView initialTab="users" lockedTab embeddedInLayout />
);
