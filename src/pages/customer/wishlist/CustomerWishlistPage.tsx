import React from "react";
import { UserDashboardView } from "../../../features/user-dashboard/UserDashboardView";

export const CustomerWishlistPage: React.FC = () => (
  <UserDashboardView initialTab="wishlist" lockedTab embeddedInLayout />
);
