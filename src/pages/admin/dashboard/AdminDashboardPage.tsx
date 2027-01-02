import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminDashboardPage: React.FC = () => (
  <AdminDashboardView initialTab="overview" lockedTab embeddedInLayout />
);
