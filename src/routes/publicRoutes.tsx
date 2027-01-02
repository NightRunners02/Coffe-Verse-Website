import React from "react";
import { Navigate, Route } from "react-router-dom";
import { PublicLayout } from "../layouts";
import { HomePage } from "../pages/public/home/HomePage";
import { MenuPage } from "../pages/public/menu/MenuPage";
import { ProductDetailPage } from "../pages/public/menu/ProductDetailPage";
import { BlogPage } from "../pages/public/blog/BlogPage";
import { BlogDetailPage } from "../pages/public/blog/BlogDetailPage";
import { RatingsPage } from "../pages/public/ratings/RatingsPage";
import { AiBaristaPage } from "../pages/public/ai-barista/AiBaristaPage";
import { LocationsPage } from "../pages/public/locations/LocationsPage";
import { WishlistPage } from "../pages/public/wishlist/WishlistPage";
import { CartPage } from "../pages/public/cart/CartPage";
import { CheckoutPage } from "../pages/public/cart/CheckoutPage";
import { OrderTrackingPage } from "../pages/public/orders/OrderTrackingPage";
import { LoginPage } from "../pages/public/auth/LoginPage";
import { AdminLoginPage } from "../pages/public/auth/AdminLoginPage";
import { NotFoundPage } from "../pages/public/not-found/NotFoundPage";

export const publicRoutes = (
  <Route element={<PublicLayout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/home" element={<Navigate to="/" replace />} />
    <Route path="/menu" element={<MenuPage />} />
    <Route path="/menu/:slug" element={<ProductDetailPage />} />
    <Route path="/blog" element={<BlogPage />} />
    <Route path="/blog/:slug" element={<BlogDetailPage />} />
    <Route path="/ratings" element={<RatingsPage />} />
    <Route path="/ai-barista" element={<AiBaristaPage />} />
    <Route path="/locations" element={<LocationsPage />} />
    <Route path="/wishlist" element={<WishlistPage />} />
    <Route path="/cart" element={<CartPage />} />
    <Route path="/checkout" element={<CheckoutPage />} />
    <Route path="/orders" element={<Navigate to="/order-tracking" replace />} />
    <Route path="/order-tracking" element={<OrderTrackingPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/user-login" element={<Navigate to="/login" replace />} />
    <Route path="/admin-login" element={<AdminLoginPage />} />
    {/* Legacy redirect aliases */}
    <Route path="/user-dashboard" element={<Navigate to="/customer/orders" replace />} />
    <Route path="/admin-dashboard" element={<Navigate to="/admin/dashboard" replace />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
);
