import React from "react";
import { UserDashboardView } from "../../../features/user-dashboard/UserDashboardView";

export const CustomerAddressesPage: React.FC = () => (
  <UserDashboardView initialTab="addresses" lockedTab embeddedInLayout />
);
