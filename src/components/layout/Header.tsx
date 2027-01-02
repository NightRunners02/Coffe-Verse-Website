import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  Heart,
  User,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Package,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AnimatePresence, motion } from "motion/react";

const NAV_LINKS: { to: string; label: string; end?: boolean }[] = [
  { to: "/", label: "Beranda", end: true },
  { to: "/menu", label: "Menu" },
  { to: "/ratings", label: "Rating" },
  { to: "/ai-barista", label: "AI Barista" },
  { to: "/locations", label: "Lokasi" },
  { to: "/blog", label: "Blog" },
];

export const Header: React.FC = () => {
  const {
    role,
    isDarkMode,
    toggleDarkMode,
    user,
    cart,
    wishlistIds,
    logout,
  } = useApp();

  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  const isNavActive = (to: string, end?: boolean) => {
    if (end) return location.pathname === "/";
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FAF9F6]/90 dark:bg-stone-950/90 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={closeMenus}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 focus:outline-none"
        >
          Coffee<span className="text-amber-700 dark:text-amber-400">Verse</span>
        </Link>

        {/* Zone 2: Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {NAV_LINKS.map((link) => {
            const active = isNavActive(link.to, link.end);
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMenus}
                className={`text-sm whitespace-nowrap shrink-0 transition-colors relative py-1 ${
                  active
                    ? "font-semibold text-stone-900 dark:text-white"
                    : "font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                }`}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="headerNavUnderline"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-amber-600 dark:bg-amber-400"
                  />
                )}
              </Link>
            );
          })}
          {role === "admin" && (
            <Link
              to="/admin/dashboard"
              onClick={closeMenus}
              className="text-sm font-semibold whitespace-nowrap shrink-0 text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 transition-colors"
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Zone 3: Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            className="p-2 rounded-full text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
          >
            {isDarkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          <Link
            to="/wishlist"
            onClick={closeMenus}
            aria-label="Favorit"
            className="hidden sm:flex p-2 rounded-full text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 relative transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-amber-600 text-white text-[10px] font-mono tabular-nums font-semibold rounded-full flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            onClick={closeMenus}
            aria-label="Keranjang belanja"
            className="hidden sm:flex p-2 rounded-full text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 relative transition-colors"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartItemCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-[10px] font-mono tabular-nums font-semibold rounded-full flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </Link>

          <div className="relative pl-1">
            {user ? (
              <button
                onClick={() => setProfileDropdownOpen((v) => !v)}
                className="flex items-center gap-1.5 p-1 pr-2 rounded-full border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus:outline-none"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover bg-stone-200"
                />
                <ChevronDown className="w-3.5 h-3.5 text-stone-500 hidden sm:block" />
              </button>
            ) : (
              <Link
                to="/login"
                onClick={closeMenus}
                className="inline-block px-4 py-2 rounded-lg bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 text-xs font-semibold whitespace-nowrap transition-colors"
              >
                Masuk
              </Link>
            )}

            <AnimatePresence>
              {user && profileDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-60 bg-white dark:bg-stone-900 rounded-xl shadow-xl border border-stone-200 dark:border-stone-800 py-2 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-stone-100 dark:border-stone-800">
                    <p className="text-sm font-semibold text-stone-900 dark:text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-stone-500 truncate">{user.email}</p>
                    <p className="mt-1.5 text-[11px] font-mono tabular-nums text-amber-700 dark:text-amber-400 font-medium">
                      {user.tier} · {user.rewardPoints} poin
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/customer/orders"
                      onClick={closeMenus}
                      className="w-full text-left px-4 py-2 text-xs text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2.5 font-medium"
                    >
                      <User className="w-4 h-4 text-stone-400" />
                      Profil & Akun
                    </Link>
                    <Link
                      to="/order-tracking"
                      onClick={closeMenus}
                      className="w-full text-left px-4 py-2 text-xs text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2.5 font-medium"
                    >
                      <Package className="w-4 h-4 text-stone-400" />
                      Pesanan Saya
                    </Link>
                    {role === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        onClick={closeMenus}
                        className="w-full text-left px-4 py-2 text-xs text-amber-700 dark:text-amber-400 font-semibold hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center gap-2.5"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Dashboard
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-stone-100 dark:border-stone-800 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2.5 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu navigasi"
            className="p-2 rounded-lg md:hidden text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-[#FAF9F6] dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 px-4 py-4 space-y-1"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={closeMenus}
                className={({ isActive }) =>
                  `block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? "bg-stone-200/70 dark:bg-stone-800 text-stone-900 dark:text-white font-semibold"
                      : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-900"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to={role === "admin" ? "/admin/dashboard" : "/admin-login"}
              onClick={closeMenus}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-amber-700 dark:text-amber-400 hover:bg-stone-100 dark:hover:bg-stone-900"
            >
              Portal Admin
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
