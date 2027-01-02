import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminFaqPage: React.FC = () => (
  <AdminDashboardView initialTab="cms-faq" lockedTab embeddedInLayout />
);
