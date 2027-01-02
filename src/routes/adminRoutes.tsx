import React from "react";
import { Navigate, Route } from "react-router-dom";
import { AdminLayout } from "../layouts";
import { ProtectedRoute } from "./ProtectedRoute";
import { AdminDashboardPage } from "../pages/admin/dashboard/AdminDashboardPage";
import { AdminUsersPage } from "../pages/admin/users/AdminUsersPage";
import { ProductListPage } from "../pages/admin/products/ProductListPage";
import { ProductCreatePage } from "../pages/admin/products/ProductCreatePage";
import { ProductEditPage } from "../pages/admin/products/ProductEditPage";
import { AdminOrdersPage } from "../pages/admin/orders/AdminOrdersPage";
import { AdminOrderDetailPage } from "../pages/admin/orders/AdminOrderDetailPage";
import { AdminReviewsPage } from "../pages/admin/reviews/AdminReviewsPage";
import { AdminInventoryPage } from "../pages/admin/inventory/AdminInventoryPage";
import { AdminPromotionsPage } from "../pages/admin/promotions/AdminPromotionsPage";
import { AdminSubscribersPage } from "../pages/admin/subscribers/AdminSubscribersPage";
import { AdminFaqPage } from "../pages/admin/cms-faq/AdminFaqPage";
import { AdminBlogListPage } from "../pages/admin/cms-blog/AdminBlogListPage";
import { AdminBlogCreatePage } from "../pages/admin/cms-blog/AdminBlogCreatePage";
import { AdminBlogEditPage } from "../pages/admin/cms-blog/AdminBlogEditPage";
import { AdminBrewGuidePage } from "../pages/admin/cms-brew-guide/AdminBrewGuidePage";
import { AdminStorePage } from "../pages/admin/cms-store/AdminStorePage";
import { AdminStoryPage } from "../pages/admin/cms-story/AdminStoryPage";
import { AdminLogsPage } from "../pages/admin/logs/AdminLogsPage";
import { AdminSettingsPage } from "../pages/admin/settings/AdminSettingsPage";
import { NotFoundPage } from "../pages/public/not-found/NotFoundPage";

export const adminRoutes = (
  <Route element={<ProtectedRoute allowedRoles={["admin"]} redirectTo="/admin-login" />}>
    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboardPage />} />
      <Route path="users" element={<AdminUsersPage />} />
      <Route path="products" element={<ProductListPage />} />
      <Route path="products/create" element={<ProductCreatePage />} />
      <Route path="products/:id/edit" element={<ProductEditPage />} />
      <Route path="orders" element={<AdminOrdersPage />} />
      <Route path="orders/:id" element={<AdminOrderDetailPage />} />
      <Route path="reviews" element={<AdminReviewsPage />} />
      <Route path="inventory" element={<AdminInventoryPage />} />
      <Route path="promotions" element={<AdminPromotionsPage />} />
      <Route path="subscribers" element={<AdminSubscribersPage />} />
      <Route path="cms-faq" element={<AdminFaqPage />} />
      <Route path="cms-blog" element={<AdminBlogListPage />} />
      <Route path="blog/create" element={<AdminBlogCreatePage />} />
      <Route path="blog/:id/edit" element={<AdminBlogEditPage />} />
      <Route path="cms-brew-guide" element={<AdminBrewGuidePage />} />
      <Route path="cms-store" element={<AdminStorePage />} />
      <Route path="cms-story" element={<AdminStoryPage />} />
      <Route path="logs" element={<AdminLogsPage />} />
      <Route path="settings" element={<AdminSettingsPage />} />
      <Route
        path="*"
        element={
          <NotFoundPage
            title="Halaman Admin Tidak Ditemukan"
            description="Menu admin yang Anda tuju tidak tersedia."
            backTo="/admin/dashboard"
            backLabel="Kembali ke Dashboard Admin"
          />
        }
      />
    </Route>
  </Route>
);
