import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminBrewGuidePage: React.FC = () => (
  <AdminDashboardView initialTab="cms-brew-guide" lockedTab embeddedInLayout />
);
