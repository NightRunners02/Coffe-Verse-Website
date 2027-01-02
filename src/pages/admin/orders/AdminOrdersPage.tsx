import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminOrdersPage: React.FC = () => (
  <AdminDashboardView initialTab="orders" lockedTab embeddedInLayout />
);
