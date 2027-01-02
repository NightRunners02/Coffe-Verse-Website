import React from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  Sparkles,
  Home,
  Coffee,
  Heart,
  User,
  LayoutDashboard,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { useApp } from "../context/AppContext";

export const PublicLayout: React.FC = () => {
  const { cart, wishlistIds, user, role } = useApp();
  const location = useLocation();

  const totalCartCount = cart.reduce((acc, ci) => acc + ci.quantity, 0);
  const isAuthRoute =
    location.pathname === "/login" ||
    location.pathname === "/user-login" ||
    location.pathname === "/admin-login";
  const isAiBaristaRoute = location.pathname.startsWith("/ai-barista");
  const isCartOrCheckout =
    location.pathname.startsWith("/cart") || location.pathname.startsWith("/checkout");

  const mobileItems = [
    { to: "/", label: "Beranda", icon: Home, end: true },
    { to: "/menu", label: "Menu", icon: Coffee },
    { to: "/ai-barista", label: "Barista", icon: Sparkles },
    { to: "/wishlist", label: "Favorit", icon: Heart, badge: wishlistIds.length },
    { to: "/cart", label: "Tas", icon: ShoppingBag, badge: totalCartCount },
    {
      to: role === "admin" ? "/admin/dashboard" : user ? "/customer/orders" : "/login",
      label: role === "admin" ? "Admin" : user ? "Akun" : "Masuk",
      icon: role === "admin" ? LayoutDashboard : User,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors duration-200 pb-16 md:pb-0">
      <Header />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {!isAuthRoute && (
        <div className="hidden md:flex fixed bottom-6 left-6 z-40 flex-col gap-2.5">
          {!isAiBaristaRoute && (
            <NavLink
              to="/ai-barista"
              className="bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-amber-400 dark:text-stone-950 p-3 rounded-full shadow-lg flex items-center justify-center border border-stone-700/60 dark:border-amber-400/50 transition-transform duration-150 hover:scale-105"
              title="Tanya AI Barista"
              aria-label="Tanya AI Barista"
            >
              <Sparkles className="w-5 h-5" />
            </NavLink>
          )}

          {totalCartCount > 0 && !isCartOrCheckout && (
            <NavLink
              to="/cart"
              className="bg-amber-600 hover:bg-amber-500 text-white p-3 rounded-full shadow-lg flex items-center justify-center relative transition-transform duration-150 hover:scale-105"
              title="Lihat Keranjang"
              aria-label="Lihat Keranjang"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-stone-950 text-white text-[10px] font-semibold font-mono tabular-nums w-5 h-5 rounded-full flex items-center justify-center">
                {totalCartCount}
              </span>
            </NavLink>
          )}
        </div>
      )}

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF9F6]/95 dark:bg-stone-950/95 border-t border-stone-200 dark:border-stone-800 backdrop-blur-md px-1 py-1.5 flex justify-around items-center">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2 text-[10px] font-medium whitespace-nowrap transition-colors relative ${
                  isActive
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.75} />
                    {Boolean(item.badge && item.badge > 0) && (
                      <span className="absolute -top-1 -right-2 bg-amber-600 text-white text-[9px] font-mono tabular-nums font-semibold min-w-[15px] h-[15px] px-0.5 rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {!isAuthRoute && <Footer />}
    </div>
  );
};
