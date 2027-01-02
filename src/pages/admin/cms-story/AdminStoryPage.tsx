import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminStoryPage: React.FC = () => (
  <AdminDashboardView initialTab="cms-story" lockedTab embeddedInLayout />
);
