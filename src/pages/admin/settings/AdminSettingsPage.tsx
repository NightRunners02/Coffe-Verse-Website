import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminSettingsPage: React.FC = () => (
  <AdminDashboardView initialTab="profile" lockedTab embeddedInLayout />
);
