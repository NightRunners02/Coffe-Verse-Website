import React from "react";
import { UserDashboardView } from "../../../features/user-dashboard/UserDashboardView";

export const CustomerProfilePage: React.FC = () => (
  <UserDashboardView initialTab="profile" lockedTab embeddedInLayout />
);
