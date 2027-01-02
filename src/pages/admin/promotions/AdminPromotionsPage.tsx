import React from "react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const AdminPromotionsPage: React.FC = () => (
  <AdminDashboardView initialTab="coupons" lockedTab embeddedInLayout />
);
