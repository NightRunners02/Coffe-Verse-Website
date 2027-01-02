import React, { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  BarChart3,
  Users,
  Package,
  ShoppingBag,
  Star,
  AlertTriangle,
  Tag,
  Mail,
  Settings,
  HelpCircle,
  Newspaper,
  Coffee,
  Store,
  BookOpen,
  Activity,
  ShieldCheck,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useApp } from "../context/AppContext";

interface AdminNavGroup {
  label: string;
  items: { to: string; label: string; icon: React.ComponentType<{ className?: string }>; badgeKey?: string }[];
}

const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: "Utama",
    items: [
      { to: "/admin/dashboard", label: "Dashboard & Analitik", icon: BarChart3 },
      { to: "/admin/users", label: "Manajemen User", icon: Users, badgeKey: "users" },
      { to: "/admin/orders", label: "Manajemen Pesanan", icon: ShoppingBag, badgeKey: "orders" },
      { to: "/admin/reviews", label: "Rating & Ulasan", icon: Star, badgeKey: "reviews" },
    ],
  },
  {
    label: "Katalog & Operasional",
    items: [
      { to: "/admin/products", label: "Katalog Produk", icon: Package, badgeKey: "products" },
      { to: "/admin/inventory", label: "Inventaris & Stok", icon: AlertTriangle, badgeKey: "lowStock" },
      { to: "/admin/promotions", label: "Voucher & Promo", icon: Tag, badgeKey: "coupons" },
      { to: "/admin/subscribers", label: "Newsletter", icon: Mail, badgeKey: "subscribers" },
    ],
  },
  {
    label: "CMS & Konten",
    items: [
      { to: "/admin/cms-blog", label: "CMS Blog", icon: Newspaper },
      { to: "/admin/cms-brew-guide", label: "CMS Panduan Seduh", icon: Coffee },
      { to: "/admin/cms-faq", label: "CMS FAQ", icon: HelpCircle },
      { to: "/admin/cms-store", label: "CMS Store & Roastery", icon: Store },
      { to: "/admin/cms-story", label: "CMS Our Story", icon: BookOpen },
    ],
  },
  {
    label: "Sistem",
    items: [
      { to: "/admin/logs", label: "Log & Audit", icon: Activity },
      { to: "/admin/settings", label: "Pengaturan Profil & Toko", icon: Settings },
    ],
  },
];

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  users: "Manajemen User",
  products: "Produk",
  create: "Tambah Baru",
  edit: "Edit Data",
  orders: "Pesanan",
  reviews: "Rating & Ulasan",
  inventory: "Inventaris & Stok",
  promotions: "Voucher & Promo",
  subscribers: "Newsletter",
  blog: "Blog",
  "cms-blog": "CMS Blog",
  "cms-brew-guide": "CMS Panduan Seduh",
  "cms-faq": "CMS FAQ",
  "cms-store": "CMS Store & Roastery",
  "cms-story": "CMS Our Story",
  logs: "Log & Audit",
  settings: "Pengaturan",
};

export const AdminLayout: React.FC = () => {
  const {
    user,
    logout,
    isDarkMode,
    toggleDarkMode,
    allUsers,
    allOrders,
    products,
    reviews,
    coupons,
    newsletterSubscribers,
  } = useApp();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const lowStockCount = products.filter((p) => p.stock <= 15).length;

  const badgeMap: Record<string, number> = {
    users: allUsers.length,
    orders: allOrders.length,
    reviews: reviews.length,
    products: products.length,
    lowStock: lowStockCount,
    coupons: coupons.length,
    subscribers: newsletterSubscribers.length,
  };

  const segments = location.pathname
    .split("/")
    .filter(Boolean)
    .slice(1); // drop "admin"

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex flex-col h-full bg-stone-950 text-stone-200">
      {/* Brand */}
      <div className="h-16 px-5 border-b border-stone-800/80 flex items-center justify-between shrink-0">
        <Link to="/admin/dashboard" onClick={onNavigate} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500 text-stone-950 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-base font-bold text-white tracking-tight">
              Coffee<span className="text-amber-400">Verse</span>
            </p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
              Admin Console
            </p>
          </div>
        </Link>
        {onNavigate && (
          <button
            onClick={onNavigate}
            aria-label="Tutup menu admin"
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-none">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const badge = item.badgeKey ? badgeMap[item.badgeKey] : undefined;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-amber-500 text-stone-950 font-semibold"
                        : "text-stone-300 hover:bg-stone-900 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-stone-950" : "text-stone-400"}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof badge === "number" && (
                        <span
                          className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                            isActive
                              ? "bg-stone-950/15 text-stone-950"
                              : item.badgeKey === "lowStock" && badge > 0
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-stone-800 text-stone-400"
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Profile + Actions */}
      <div className="p-3 border-t border-stone-800/80 space-y-2 shrink-0">
        {user && (
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <img
              src={user.avatar}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover bg-stone-800 border border-stone-700"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-amber-400 font-mono truncate">{user.email}</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          <Link
            to="/"
            onClick={onNavigate}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-medium bg-stone-900 text-stone-300 hover:bg-stone-800 hover:text-white border border-stone-800"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Website</span>
          </Link>
          <button
            onClick={logout}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-medium bg-rose-950/50 text-rose-300 hover:bg-rose-950 border border-rose-900/50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex font-sans transition-colors duration-200">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-stone-800/80">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl"
            >
              {renderSidebarContent(() => setDrawerOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Admin Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#FAF9F6]/95 dark:bg-stone-950/95 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka navigasi admin"
              className="lg:hidden p-2 rounded-lg text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 truncate">
              <Link to="/admin/dashboard" className="hover:text-amber-700 dark:hover:text-amber-400 font-medium">
                Admin
              </Link>
              {segments.map((seg, idx) => {
                const isLast = idx === segments.length - 1;
                const label = SEGMENT_LABELS[seg] || decodeURIComponent(seg);
                const href = `/admin/${segments.slice(0, idx + 1).join("/")}`;
                return (
                  <React.Fragment key={`${seg}-${idx}`}>
                    <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    {isLast ? (
                      <span className="font-semibold text-stone-900 dark:text-white truncate">{label}</span>
                    ) : (
                      <Link to={href} className="hover:text-amber-700 dark:hover:text-amber-400 truncate">
                        {label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/admin/products/create"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>+ Produk</span>
            </Link>
            <Link
              to="/admin/blog/create"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-stone-800 hover:bg-stone-800 dark:hover:bg-stone-700 text-white text-xs font-semibold transition-colors whitespace-nowrap border border-stone-700/60"
            >
              <span>+ Artikel</span>
            </Link>
            <button
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
              className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Admin Route Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
