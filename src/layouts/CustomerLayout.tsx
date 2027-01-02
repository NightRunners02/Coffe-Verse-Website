import React from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  Award,
  Heart,
  MapPin,
  User as UserIcon,
  Shield,
  Package,
  ChevronRight,
  LogOut,
  Home,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { useApp } from "../context/AppContext";
import { BrandLogo } from "../components/brand";

const CUSTOMER_NAV = [
  { to: "/customer/orders", label: "Riwayat Pesanan", icon: ShoppingBag },
  { to: "/customer/rewards", label: "Reward Points", icon: Award },
  { to: "/customer/wishlist", label: "Wishlist Favorit", icon: Heart },
  { to: "/customer/addresses", label: "Daftar Alamat", icon: MapPin },
  { to: "/customer/profile", label: "Edit Profil", icon: UserIcon },
  { to: "/customer/security", label: "Keamanan Akun", icon: Shield },
  { to: "/order-tracking", label: "Lacak Pesanan", icon: Package },
];

const CUSTOMER_LABEL_MAP: Record<string, string> = {
  orders: "Riwayat Pesanan",
  rewards: "Reward Points",
  wishlist: "Wishlist Favorit",
  addresses: "Daftar Alamat",
  profile: "Edit Profil",
  security: "Keamanan Akun",
};

export const CustomerLayout: React.FC = () => {
  const { user, logout, wishlistIds, orders } = useApp();
  const location = useLocation();

  const segment = location.pathname.split("/")[2] || "orders";
  const pageTitle = CUSTOMER_LABEL_MAP[segment] || "Dashboard Akun";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors duration-200">
      <Header />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
          <Link to="/" className="hover:text-amber-700 dark:hover:text-amber-400 flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <Link to="/customer/orders" className="hover:text-amber-700 dark:hover:text-amber-400">
            Akun Pelanggan
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <span className="font-semibold text-stone-900 dark:text-white">{pageTitle}</span>
        </nav>

        {/* Mobile Horizontal Menu */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto scrollbar-none pb-2 -mx-4 px-4">
          {CUSTOMER_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors border ${
                    isActive
                      ? "bg-amber-500 text-stone-950 border-amber-500"
                      : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800"
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-4 space-y-4 sticky top-24">
            <div className="pb-3 border-b border-stone-100 dark:border-stone-800">
              <BrandLogo variant="horizontal" tone="auto" size="xs" subtitle="Customer Portal" />
            </div>
            {user && (
              <div className="flex items-center gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
                <img
                  src={user.avatar}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover bg-stone-200 border border-stone-200 dark:border-stone-700"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-stone-900 dark:text-white truncate">{user.name}</p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold">
                    {user.tier || "Silver"} · {user.rewardPoints} pts
                  </p>
                </div>
              </div>
            )}

            <nav className="space-y-1">
              {CUSTOMER_NAV.map((item) => {
                const Icon = item.icon;
                const badgeCount =
                  item.to === "/customer/orders"
                    ? orders.length
                    : item.to === "/customer/wishlist"
                    ? wishlistIds.length
                    : undefined;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-amber-500/15 text-amber-800 dark:text-amber-400"
                          : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {typeof badgeCount === "number" && badgeCount > 0 && (
                      <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                        {badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-stone-100 dark:border-stone-800">
              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar Akun</span>
              </button>
            </div>
          </aside>

          {/* Route Outlet */}
          <main className="lg:col-span-9 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
};
