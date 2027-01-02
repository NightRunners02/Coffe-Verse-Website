import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminInventoryPage: React.FC = () => (
  <AdminDashboardView initialTab="inventory" lockedTab embeddedInLayout />
);
