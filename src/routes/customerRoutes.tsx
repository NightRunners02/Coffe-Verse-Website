import React from "react";
import { Navigate, Route } from "react-router-dom";
import { CustomerLayout } from "../layouts";
import { ProtectedRoute } from "./ProtectedRoute";
import { CustomerOrdersPage } from "../pages/customer/orders/CustomerOrdersPage";
import { CustomerRewardsPage } from "../pages/customer/rewards/CustomerRewardsPage";
import { CustomerWishlistPage } from "../pages/customer/wishlist/CustomerWishlistPage";
import { CustomerAddressesPage } from "../pages/customer/addresses/CustomerAddressesPage";
import { CustomerProfilePage } from "../pages/customer/profile/CustomerProfilePage";
import { CustomerSecurityPage } from "../pages/customer/security/CustomerSecurityPage";

export const customerRoutes = (
  <Route element={<ProtectedRoute allowedRoles={["customer", "admin"]} redirectTo="/login" />}>
    <Route path="/customer" element={<CustomerLayout />}>
      <Route index element={<Navigate to="/customer/orders" replace />} />
      <Route path="orders" element={<CustomerOrdersPage />} />
      <Route path="rewards" element={<CustomerRewardsPage />} />
      <Route path="wishlist" element={<CustomerWishlistPage />} />
      <Route path="addresses" element={<CustomerAddressesPage />} />
      <Route path="profile" element={<CustomerProfilePage />} />
      <Route path="security" element={<CustomerSecurityPage />} />
    </Route>
  </Route>
);
