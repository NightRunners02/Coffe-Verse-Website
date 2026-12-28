import React from "react";
import { AppProvider, useApp, ViewTab } from "./context/AppContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { HomeView } from "./views/HomeView";
import { MenuView } from "./views/MenuView";
import { ProductDetailView } from "./views/ProductDetailView";
import { CartView } from "./views/CartView";
import { CheckoutView } from "./views/CheckoutView";
import { OrderTrackingView } from "./views/OrderTrackingView";
import { AiBaristaView } from "./views/AiBaristaView";
import { UserDashboardView } from "./views/UserDashboardView";
import { AdminDashboardView } from "./views/AdminDashboardView";
import { WishlistView } from "./views/WishlistView";
import { BlogView } from "./views/BlogView";
import { LocationsView } from "./views/LocationsView";
import { RatingBoardView } from "./features/ratings/RatingBoardView";
import { UserLoginView } from "./views/UserLoginView";
import { AdminLoginView } from "./views/AdminLoginView";
import {
  ShoppingBag,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  Home,
  Coffee,
  Heart,
  User,
  LayoutDashboard,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const MainContent: React.FC = () => {
  const { currentView, cart, notification, clearNotification, setCurrentView, wishlistIds, user, role } = useApp();

  const totalCartCount = cart.reduce((acc, ci) => acc + ci.quantity, 0);
  const isAuthView = currentView === "user-login" || currentView === "admin-login";

  const renderView = () => {
    switch (currentView) {
      case "home":
        return <HomeView />;
      case "menu":
        return <MenuView />;
      case "product-detail":
        return <ProductDetailView />;
      case "cart":
        return <CartView />;
      case "checkout":
        return <CheckoutView />;
      case "order-tracking":
        return <OrderTrackingView />;
      case "ai-barista":
        return <AiBaristaView />;
      case "user-dashboard":
        return <UserDashboardView />;
      case "admin-dashboard":
        return <AdminDashboardView />;
      case "user-login":
        return <UserLoginView />;
      case "admin-login":
        return <AdminLoginView />;
      case "wishlist":
        return <WishlistView />;
      case "blog":
        return <BlogView />;
      case "locations":
        return <LocationsView />;
      case "ratings":
        return <RatingBoardView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors duration-200 pb-16 md:pb-0">
      {/* Toast Notification Popup */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 max-w-sm w-[calc(100vw-2rem)]"
          >
            <div
              className={`px-4 py-3 rounded-xl shadow-lg border flex items-center gap-3 text-xs font-medium ${
                notification.type === "error"
                  ? "bg-rose-950 text-rose-100 border-rose-700/60"
                  : notification.type === "success"
                  ? "bg-stone-900 text-stone-50 border-amber-600/40"
                  : "bg-stone-900 text-stone-100 border-stone-700"
              }`}
            >
              {notification.type === "error" ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <span className="flex-1 leading-snug">{notification.message}</span>
              <button
                onClick={clearNotification}
                aria-label="Tutup notifikasi"
                className="text-stone-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header */}
      <Header />

      {/* Smooth Animated View Container */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Desktop Floating Action Buttons */}
      {!isAuthView && (
        <div className="hidden md:flex fixed bottom-6 left-6 z-40 flex-col gap-2.5">
          {currentView !== "ai-barista" && (
            <button
              onClick={() => setCurrentView("ai-barista")}
              className="bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-amber-400 dark:text-stone-950 p-3 rounded-full shadow-lg flex items-center justify-center border border-stone-700/60 dark:border-amber-400/50 transition-transform duration-150 hover:scale-105"
              title="Tanya AI Barista"
              aria-label="Tanya AI Barista"
            >
              <Sparkles className="w-5 h-5" />
            </button>
          )}

          {totalCartCount > 0 && currentView !== "cart" && currentView !== "checkout" && (
            <button
              onClick={() => setCurrentView("cart")}
              className="bg-amber-600 hover:bg-amber-500 text-white p-3 rounded-full shadow-lg flex items-center justify-center relative transition-transform duration-150 hover:scale-105"
              title="Lihat Keranjang"
              aria-label="Lihat Keranjang"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-stone-950 text-white text-[10px] font-semibold font-mono tabular-nums w-5 h-5 rounded-full flex items-center justify-center">
                {totalCartCount}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Mobile Navigation Bar (< md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF9F6]/95 dark:bg-stone-950/95 border-t border-stone-200 dark:border-stone-800 backdrop-blur-md px-1 py-1.5 flex justify-around items-center">
        {[
          { id: "home", label: "Beranda", icon: Home },
          { id: "menu", label: "Menu", icon: Coffee },
          { id: "ai-barista", label: "Barista", icon: Sparkles },
          { id: "wishlist", label: "Favorit", icon: Heart, badge: wishlistIds.length },
          { id: "cart", label: "Tas", icon: ShoppingBag, badge: totalCartCount },
          {
            id: role === "admin" ? "admin-dashboard" : user ? "user-dashboard" : "user-login",
            label: role === "admin" ? "Admin" : user ? "Akun" : "Masuk",
            icon: role === "admin" ? LayoutDashboard : User,
          },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as ViewTab)}
              className={`flex flex-col items-center justify-center py-1 px-2 text-[10px] font-medium whitespace-nowrap transition-colors relative ${
                isActive
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <div className="relative">
                <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.75} />
                {Boolean(item.badge && item.badge > 0) && (
                  <span className="absolute -top-1 -right-2 bg-amber-600 text-white text-[9px] font-mono tabular-nums font-semibold min-w-[15px] h-[15px] px-0.5 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Footer */}
      {!isAuthView && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
