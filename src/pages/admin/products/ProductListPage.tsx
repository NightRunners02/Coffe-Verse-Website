import React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { AdminDashboardView } from "../../../features/admin-dashboard/AdminDashboardView";

export const ProductListPage: React.FC = () => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-display font-bold text-stone-900 dark:text-white">
          Katalog Produk
        </h1>
        <p className="text-xs text-stone-500 dark:text-stone-400">
          Kelola harga, stok, kategori, dan status tampil setiap menu Coffee Verse.
        </p>
      </div>
      <Link
        to="/admin/products/create"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>Tambah Produk</span>
      </Link>
    </div>
    <AdminDashboardView initialTab="products" lockedTab embeddedInLayout />
  </div>
);
