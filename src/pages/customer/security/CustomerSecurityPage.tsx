import React from "react";
import { UserDashboardView } from "../../../features/user-dashboard/UserDashboardView";

export const CustomerSecurityPage: React.FC = () => (
  <UserDashboardView initialTab="security" lockedTab embeddedInLayout />
);
