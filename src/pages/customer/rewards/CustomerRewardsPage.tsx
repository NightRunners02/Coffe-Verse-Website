import React from "react";
import { UserDashboardView } from "../../../features/user-dashboard/UserDashboardView";

export const CustomerRewardsPage: React.FC = () => (
  <UserDashboardView initialTab="rewards" lockedTab embeddedInLayout />
);
