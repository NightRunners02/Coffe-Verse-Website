import React, { useState } from "react";
import {
  Coffee,
  Search,
  ShoppingCart,
  Heart,
  Bell,
  User,
  Sparkles,
  Sun,
  Moon,
  ChevronDown,
  Globe,
  MapPin,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Package,
  Receipt,
  Shield,
} from "lucide-react";
import { useApp, ViewTab } from "../context/AppContext";
import { AnimatePresence, motion } from "motion/react";

export const Header: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    role,
    setRole,
    language,
    setLanguage,
    currency,
    setCurrency,
    isDarkMode,
    toggleDarkMode,
    user,
    cart,
    wishlistIds,
    unreadNotificationCount,
    logout,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleNavClick = (view: ViewTab) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 transition-colors">
      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-2.5 group text-left focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-700 via-amber-600 to-amber-500 p-0.5 shadow-md group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-amber-950 rounded-[10px] flex items-center justify-center text-amber-400">
              <Coffee className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-zinc-900 dark:text-white font-display flex items-center gap-1">
              Coffee<span className="text-amber-600 dark:text-amber-500">Verse</span>
            </span>
            <span className="text-[10px] block font-medium tracking-widest text-amber-700 dark:text-amber-400 uppercase -mt-1">
              Boutique Roastery
            </span>
          </div>
        </motion.button>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            onClick={() => handleNavClick("home")}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === "home"
                ? "bg-amber-100/80 dark:bg-amber-900/30 text-amber-900 dark:text-amber-300 font-semibold"
                : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Beranda
          </button>

          <button
            onClick={() => handleNavClick("menu")}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === "menu"
                ? "bg-amber-100/80 dark:bg-amber-900/30 text-amber-900 dark:text-amber-300 font-semibold"
                : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Menu & Beans
          </button>

          <button
            onClick={() => handleNavClick("ai-barista")}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              currentView === "ai-barista"
                ? "bg-amber-500 text-white font-semibold shadow-sm"
                : "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800/60"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-300 animate-pulse" />
            AI Barista Matcher
          </button>

          <button
            onClick={() => handleNavClick("locations")}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              currentView === "locations"
                ? "bg-amber-100/80 dark:bg-amber-900/30 text-amber-900 dark:text-amber-300 font-semibold"
                : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            <MapPin className="w-4 h-4 text-amber-600" />
            Lokasi Store
          </button>

          <button
            onClick={() => handleNavClick("blog")}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === "blog"
                ? "bg-amber-100/80 dark:bg-amber-900/30 text-amber-900 dark:text-amber-300 font-semibold"
                : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Blog & Guide
          </button>

          {role === "admin" && (
            <button
              onClick={() => handleNavClick("admin-dashboard")}
              className="px-3 py-2 rounded-lg text-sm font-semibold bg-zinc-900 text-white dark:bg-amber-500 dark:text-zinc-950 flex items-center gap-1.5 shadow-sm ml-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin Portal
            </button>
          )}
        </nav>

        {/* Right Utility Buttons */}
        <div className="flex items-center gap-2">
          {/* Quick Search Button */}
          <button
            onClick={() => handleNavClick("menu")}
            className="p-2.5 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Cari Kopi"
          >
            <Search className="w-5 h-5" />
          </button>



          {/* Wishlist Button (Desktop) */}
          <button
            onClick={() => handleNavClick("wishlist")}
            className="hidden sm:flex p-2.5 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 relative transition-colors"
            title="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </button>

          {/* Cart Button (Desktop) */}
          <button
            onClick={() => handleNavClick("cart")}
            className="hidden sm:flex p-2.5 rounded-full bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors relative shadow-sm font-bold items-center gap-1"
            title="Keranjang Belanja"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartItemCount > 0 && (
              <span className="bg-zinc-900 text-amber-400 text-xs px-1.5 py-0.5 rounded-full font-extrabold min-w-[20px] text-center">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* User Profile / Auth Actions */}
          <div className="relative pl-1">
            {user ? (
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1 rounded-full border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors focus:outline-none"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-amber-500"
                />
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500 hidden sm:block" />
              </button>
            ) : (
              <button
                onClick={() => handleNavClick("user-login")}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition-all shadow-sm flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Masuk</span>
              </button>
            )}

            {/* Profile Dropdown Menu */}
            <AnimatePresence>
              {user && profileDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-64 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 py-2 z-50"
                >
                  <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                        {user.name}
                      </p>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400">
                        {user.role}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                    <div className="mt-2 flex items-center justify-between text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2.5 py-1 rounded-lg border border-amber-200/50 dark:border-amber-800/40">
                      <span>Tier {user.tier}</span>
                      <span>{user.rewardPoints} Poin</span>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => handleNavClick("user-dashboard")}
                      className="w-full text-left px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 font-medium"
                    >
                      <User className="w-4 h-4 text-amber-600" />
                      Dashboard Saya
                    </button>

                    <button
                      onClick={() => handleNavClick("order-tracking")}
                      className="w-full text-left px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 font-medium"
                    >
                      <Package className="w-4 h-4 text-amber-600" />
                      Pesanan Saya
                    </button>

                    {role === "admin" && (
                      <button
                        onClick={() => handleNavClick("admin-dashboard")}
                        className="w-full text-left px-4 py-2 text-sm text-amber-700 dark:text-amber-400 font-bold hover:bg-amber-50 dark:hover:bg-amber-950/50 flex items-center gap-2.5"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Control Center
                      </button>
                    )}
                  </div>

                  <div className="border-t border-zinc-100 dark:border-zinc-800 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2.5 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar Akun
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg lg:hidden text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 text-amber-500" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar / Drawer Menu with Motion */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="lg:hidden overflow-hidden bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-4 pt-3 pb-6 space-y-3 shadow-2xl"
          >
            <div className="hidden flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800 text-xs">
              <span className="font-bold text-zinc-500 uppercase tracking-wider">Mode Akses:</span>
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl">
                <button
                  onClick={() => setRole("customer")}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all ${
                    role === "customer"
                      ? "bg-amber-500 text-zinc-950 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  Pelanggan
                </button>
                <button
                  onClick={() => setRole("admin")}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all ${
                    role === "admin"
                      ? "bg-amber-500 text-zinc-950 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>

            <button
              onClick={() => handleNavClick("home")}
              className="block w-full text-left px-3 py-2.5 rounded-xl font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              Beranda Utama
            </button>
            <button
              onClick={() => handleNavClick("menu")}
              className="block w-full text-left px-3 py-2.5 rounded-xl font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              Katalog Menu & Biji Kopi
            </button>
            <button
              onClick={() => handleNavClick("ai-barista")}
              className="w-full text-left px-3.5 py-2.5 rounded-xl font-extrabold bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 flex items-center justify-between shadow-sm"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-zinc-950 animate-pulse" /> AI Barista Recommendation
              </span>
            </button>
            <button
              onClick={() => handleNavClick("locations")}
              className="block w-full text-left px-3 py-2.5 rounded-xl font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              Lokasi & Jam Buka Store
            </button>
            <button
              onClick={() => handleNavClick("blog")}
              className="block w-full text-left px-3 py-2.5 rounded-xl font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              Blog & Panduan Seduh Kopi
            </button>

            {role === "admin" ? (
              <button
                onClick={() => handleNavClick("admin-dashboard")}
                className="w-full text-left px-3 py-2.5 rounded-xl font-black bg-zinc-900 text-amber-400 dark:bg-amber-500 dark:text-zinc-950 flex items-center gap-2 shadow-md"
              >
                <LayoutDashboard className="w-4 h-4" />
                Portal Dashboard Admin
              </button>
            ) : (
              <button
                onClick={() => handleNavClick(user ? "user-dashboard" : "user-login")}
                className="w-full text-left px-3 py-2.5 rounded-xl font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                {user ? "Dashboard Saya & Profil" : "Masuk / Daftar Akun"}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

