import React from "react";
import { AppProvider, useApp, ViewTab } from "./context/AppContext";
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
import { UserLoginView } from "./views/UserLoginView";
import { AdminLoginView } from "./views/AdminLoginView";
import { ShoppingBag, Sparkles, X, CheckCircle2, Home, Coffee, Heart, User, LayoutDashboard } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const MainContent: React.FC = () => {
  const { currentView, cart, notification, clearNotification, setCurrentView, wishlistIds, user, role } = useApp();

  const totalCartCount = cart.reduce((acc, ci) => acc + ci.quantity, 0);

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
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-300 pb-16 md:pb-0">
      {/* Toast Notification Popup */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 max-w-sm w-[calc(100vw-2rem)]"
          >
            <div
              className={`px-4 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 text-xs font-bold ${
                notification.type === "success"
                  ? "bg-zinc-900 text-white border-amber-500/50"
                  : notification.type === "error"
                  ? "bg-rose-950 text-rose-200 border-rose-500/50"
                  : "bg-zinc-900 text-zinc-200 border-zinc-700"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="flex-1">{notification.message}</span>
              <button onClick={clearNotification} className="text-zinc-400 hover:text-white">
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
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Desktop Floating Action Buttons (Hidden on small screens) */}
      <div className="hidden md:flex fixed bottom-6 left-6 z-40 flex-col gap-3">
        {/* AI Barista FAB */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrentView("ai-barista")}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-black p-3.5 rounded-full shadow-2xl flex items-center justify-center border border-amber-300/40 group"
          title="Tanya AI Barista"
        >
          <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
        </motion.button>

        {/* Floating Cart FAB */}
        {totalCartCount > 0 && currentView !== "cart" && currentView !== "checkout" && (
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentView("cart")}
            className="bg-zinc-950 dark:bg-amber-500 text-amber-400 dark:text-zinc-950 font-black p-3.5 rounded-full shadow-2xl flex items-center justify-center border border-amber-500/40 relative"
            title="Lihat Keranjang"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-zinc-950">
              {totalCartCount}
            </span>
          </motion.button>
        )}
      </div>

      {/* Dedicated Mobile Navigation Dock Bar (Screens < md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-950/95 border-t border-zinc-200 dark:border-zinc-800 backdrop-blur-md px-2 py-1.5 flex justify-around items-center shadow-2xl">
        {[
          { id: "home", label: "Beranda", icon: Home },
          { id: "menu", label: "Menu", icon: Coffee },
          { id: "ai-barista", label: "AI Barista", icon: Sparkles, highlight: true },
          { id: "wishlist", label: "Wishlist", icon: Heart, badge: wishlistIds.length },
          { id: "cart", label: "Keranjang", icon: ShoppingBag, badge: totalCartCount },
          {
            id: role === "admin" ? "admin-dashboard" : user ? "user-dashboard" : "user-login",
            label: role === "admin" ? "Admin" : user ? "Saya" : "Masuk",
            icon: role === "admin" ? LayoutDashboard : User,
          },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as ViewTab)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-bold transition-all relative ${
                item.highlight
                  ? isActive
                    ? "text-amber-500 font-extrabold"
                    : "text-amber-600 dark:text-amber-400"
                  : isActive
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${item.highlight ? "animate-pulse" : ""}`} />
                {Boolean(item.badge && item.badge > 0) && (
                  <span className="absolute -top-1.5 -right-2 bg-amber-500 text-zinc-950 text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="mt-0.5">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="w-1 h-1 bg-amber-500 rounded-full mt-0.5"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

