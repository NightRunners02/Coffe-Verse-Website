import React from "react";
import { UserDashboardView } from "../../../features/user-dashboard/UserDashboardView";

export const CustomerOrdersPage: React.FC = () => (
  <UserDashboardView initialTab="orders" lockedTab embeddedInLayout />
);
