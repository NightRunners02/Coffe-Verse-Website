import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminLogsPage: React.FC = () => (
  <AdminDashboardView initialTab="logs" lockedTab embeddedInLayout />
);
