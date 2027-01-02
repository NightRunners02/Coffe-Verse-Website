import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminStorePage: React.FC = () => (
  <AdminDashboardView initialTab="cms-store" lockedTab embeddedInLayout />
);
