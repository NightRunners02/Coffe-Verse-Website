import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminSubscribersPage: React.FC = () => (
  <AdminDashboardView initialTab="subscribers" lockedTab embeddedInLayout />
);
