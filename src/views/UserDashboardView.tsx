import React, { useState } from "react";
import {
  User as UserIcon,
  ShoppingBag,
  Award,
  Heart,
  MapPin,
  Shield,
  Key,
  Clock,
  ArrowRight,
  ChevronRight,
  LogOut,
  Edit2,
  CheckCircle,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { DashboardTableSkeleton, ProductGridSkeleton } from "../components/SkeletonLoaders";
import { AnimatePresence, motion } from "motion/react";

export const UserDashboardView: React.FC = () => {
  const {
    user,
    orders = [],
    cart = [],
    wishlistIds = [],
    notifications = [],
    products = [],
    setCurrentView,
    setSelectedOrderId,
    formatPrice,
    updateProfile,
    addAddress,
    deleteAddress,
    addNotification,
    getUserProfileCompletion,
  } = useApp();
  const [activeTab, setActiveTab] = useState<"orders" | "wishlist" | "addresses" | "profile" | "security">("orders");
  const [isLoading, setIsLoading] = useState(false);

  // Profile Edit state
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [profilePhone, setProfilePhone] = useState(user?.phone || "");
  const [profileAvatar, setProfileAvatar] = useState(user?.avatar || "");
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");

  // New Address State
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [newAddrLabel, setNewAddrLabel] = useState("Rumah");
  const [newAddrRecipient, setNewAddrRecipient] = useState(user?.name || "");
  const [newAddrPhone, setNewAddrPhone] = useState(user?.phone || "");
  const [newAddrFull, setNewAddrFull] = useState("");
  const [newAddrCity, setNewAddrCity] = useState("Jakarta Selatan");
  const [newAddrProvince, setNewAddrProvince] = useState("DKI Jakarta");
  const [newAddrPostal, setNewAddrPostal] = useState("12190");

  const handleTabChange = (tab: "orders" | "wishlist" | "addresses" | "profile" | "security") => {
    setActiveTab(tab);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 250);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: profileName,
      email: profileEmail,
      phone: profilePhone,
      avatar: profileAvatar,
    });
    setSaveSuccessMsg("Profil pengguna berhasil diperbarui!");
    addNotification({
      title: "Profil Diperbarui",
      message: "Data diri dan foto profil Anda telah berhasil disimpan.",
      type: "success",
    });
    setTimeout(() => setSaveSuccessMsg(""), 4000);
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrFull.trim()) return;
    addAddress({
      label: newAddrLabel,
      recipientName: newAddrRecipient,
      phone: newAddrPhone,
      fullAddress: newAddrFull,
      city: newAddrCity,
      province: newAddrProvince,
      postalCode: newAddrPostal,
      isPrimary: (user?.addresses || []).length === 0,
    });
    setShowAddAddressModal(false);
    setNewAddrFull("");
    addNotification({
      title: "Alamat Pengiriman Ditambahkan",
      message: `Alamat baru "${newAddrLabel}" siap digunakan untuk pemesanan kopi.`,
      type: "success",
    });
  };

  if (!user) return null;

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
  const totalSpending = orders.reduce((acc, o) => acc + (o.paymentStatus === "Paid" ? o.grandTotal : 0), 0);
  const completionScore = getUserProfileCompletion(user);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-zinc-900 to-amber-900 border border-amber-800/40 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black font-display">{user.name}</h1>
              <span className="bg-amber-500 text-zinc-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                {user.tier || "Silver"} Member
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {user.status || "Active"}
              </span>
            </div>
            <p className="text-xs text-zinc-300 mt-0.5">@{user.username || "user"} • {user.email} • {user.phone}</p>
          </div>
        </div>

        {/* Stats Badges */}
        <div className="flex items-center gap-4 bg-zinc-950/60 p-3 rounded-2xl border border-zinc-800 text-xs">
          <div className="px-3 border-r border-zinc-800">
            <p className="text-zinc-400 text-[10px]">Reward Points</p>
            <p className="text-amber-400 font-black text-base flex items-center gap-1">
              <Award className="w-4 h-4" /> {user.rewardPoints} Pts
            </p>
          </div>
          <div className="px-3 border-r border-zinc-800">
            <p className="text-zinc-400 text-[10px]">Kelengkapan Profil</p>
            <p className="text-emerald-400 font-black text-base">{completionScore}%</p>
          </div>
          <div className="px-3">
            <p className="text-zinc-400 text-[10px]">Total Pesanan</p>
            <p className="text-white font-black text-base">{orders.length} Transaksi</p>
          </div>
        </div>
      </div>

      {/* Overview Metrics Cards Grid (Section 1: User Account Stats) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Total Orders</p>
          <p className="text-xl font-black text-zinc-900 dark:text-white">{orders.length}</p>
          <p className="text-[10px] text-zinc-500">
            {orders.length === 0 ? "Belum ada transaksi" : "Pesanan berhasil"}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Total Spending</p>
          <p className="text-lg font-black text-amber-600 dark:text-amber-400">{formatPrice(totalSpending)}</p>
          <p className="text-[10px] text-zinc-500">Total belanja kopi</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Wishlist</p>
          <p className="text-xl font-black text-zinc-900 dark:text-white">{wishlistIds.length}</p>
          <p className="text-[10px] text-zinc-500">Produk favorit</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Keranjang</p>
          <p className="text-xl font-black text-zinc-900 dark:text-white">{cart.length}</p>
          <p className="text-[10px] text-zinc-500">Item siap beli</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Reward Poin</p>
          <p className="text-xl font-black text-amber-500">{user.rewardPoints}</p>
          <p className="text-[10px] text-zinc-500">Poin cashback</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Loyalty Level</p>
          <p className="text-base font-black text-emerald-600 dark:text-emerald-400">{user.tier || "Silver"}</p>
          <p className="text-[10px] text-zinc-500">Tingkat member</p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-2 text-xs font-bold overflow-x-auto scrollbar-none">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => handleTabChange("orders")}
          className={`px-4 py-2 rounded-2xl flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === "orders"
              ? "bg-amber-500 text-zinc-950 shadow-md font-extrabold"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Riwayat Pesanan ({orders.length})</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => handleTabChange("wishlist")}
          className={`px-4 py-2 rounded-2xl flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === "wishlist"
              ? "bg-amber-500 text-zinc-950 shadow-md font-extrabold"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800"
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Wishlist Favorit ({wishlistIds.length})</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => handleTabChange("addresses")}
          className={`px-4 py-2 rounded-2xl flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === "addresses"
              ? "bg-amber-500 text-zinc-950 shadow-md font-extrabold"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800"
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Daftar Alamat ({user.addresses?.length || 0})</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => handleTabChange("profile")}
          className={`px-4 py-2 rounded-2xl flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === "profile"
              ? "bg-amber-500 text-zinc-950 shadow-md font-extrabold"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800"
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Edit Profil</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => handleTabChange("security")}
          className={`px-4 py-2 rounded-2xl flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === "security"
              ? "bg-amber-500 text-zinc-950 shadow-md font-extrabold"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800"
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Keamanan Akun</span>
        </motion.button>
      </div>

      {/* Skeleton Loading State */}
      {isLoading ? (
        activeTab === "wishlist" ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <DashboardTableSkeleton rows={4} />
        )
      ) : (
        <>
          {/* Tab Contents */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.length > 0 ? (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-amber-600 dark:text-amber-400">
                      {order.orderNumber}
                    </span>
                    <span className="bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full">
                      {order.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">Tanggal: {order.createdAt}</p>
                  <p className="text-xs font-bold text-zinc-900 dark:text-white">
                    {order.items.length} item • Total: {formatPrice(order.grandTotal)}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedOrderId(order.id);
                    setCurrentView("order-tracking");
                  }}
                  className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 hover:opacity-90 transition-opacity"
                >
                  <span>Lacak Pesanan</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-xs text-zinc-500 italic text-center py-12">Belum ada riwayat transaksi.</p>
          )}
        </div>
      )}

      {activeTab === "wishlist" && (
        <div className="space-y-4">
          {wishlistProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlistProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center gap-3 shadow-sm"
                >
                  <img src={p.thumbnail} alt={p.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{p.name}</h4>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-mono mt-0.5">
                      {formatPrice(p.discountPrice || p.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500 italic text-center py-12">Wishlist Anda masih kosong.</p>
          )}
        </div>
      )}

      {activeTab === "addresses" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white">Alamat Pengiriman Terdaftar</h3>
            <button
              onClick={() => setShowAddAddressModal(true)}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Alamat Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(user.addresses || []).map((addr) => (
              <div
                key={addr.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-3 shadow-sm relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-zinc-900 dark:text-white flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-500" /> {addr.label}
                  </span>
                  <div className="flex items-center gap-2">
                    {addr.isPrimary && (
                      <span className="bg-emerald-500/20 text-emerald-500 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        Utama
                      </span>
                    )}
                    <button
                      onClick={() => deleteAddress(addr.id)}
                      className="text-zinc-400 hover:text-rose-500 p-1 rounded-lg transition-colors"
                      title="Hapus Alamat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{addr.recipientName} ({addr.phone})</p>
                <p className="text-xs text-zinc-500 leading-relaxed">{addr.fullAddress}, {addr.city}, {addr.province} {addr.postalCode}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6 max-w-2xl shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <h3 className="font-black text-base text-zinc-900 dark:text-white font-display">Pengaturan Profile Pengguna</h3>
              <p className="text-xs text-zinc-500">Perbarui identitas akun, email, dan foto profil Anda.</p>
            </div>
            <span className="bg-amber-500/10 text-amber-500 text-xs font-bold px-3 py-1 rounded-full uppercase">
              {user.role}
            </span>
          </div>

          {saveSuccessMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{saveSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="flex items-center gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/80">
              <img
                src={profileAvatar || user.avatar}
                alt="Avatar Preview"
                className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-500"
              />
              <div className="flex-1 space-y-1">
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block">URL Foto Profil / Avatar:</label>
                <input
                  type="text"
                  value={profileAvatar}
                  onChange={(e) => setProfileAvatar(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Nama Lengkap:</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Nomor Telepon / WhatsApp:</label>
                <input
                  type="text"
                  required
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Alamat Email:</label>
              <input
                type="email"
                required
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-6 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan Profile</span>
            </button>
          </form>
        </div>
      )}

      {activeTab === "security" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 max-w-md shadow-sm">
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Ubah Password & Keamanan Akun</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addNotification({
                title: "Kata Sandi Berhasil Diperbarui",
                message: "Kata sandi akun Anda telah diperbarui secara aman.",
                type: "success",
              });
              alert("Kata sandi berhasil diubah!");
            }}
            className="space-y-3 text-xs"
          >
            <div>
              <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Password Lama:</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Password Baru:</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-2.5 rounded-xl text-xs shadow-sm"
            >
              Simpan Perubahan Password
            </button>
          </form>
        </div>
      )}

      {/* Add Address Modal */}
      {showAddAddressModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm">Tambah Alamat Pengiriman Baru</h3>
              <button onClick={() => setShowAddAddressModal(false)} className="text-zinc-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAddress} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Label Alamat:</label>
                  <input
                    type="text"
                    required
                    value={newAddrLabel}
                    onChange={(e) => setNewAddrLabel(e.target.value)}
                    placeholder="Rumah / Kantor / Apt"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nama Penerima:</label>
                  <input
                    type="text"
                    required
                    value={newAddrRecipient}
                    onChange={(e) => setNewAddrRecipient(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nomor Telepon Penerima:</label>
                <input
                  type="text"
                  required
                  value={newAddrPhone}
                  onChange={(e) => setNewAddrPhone(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Alamat Lengkap (Jalan, No. Rumah, RT/RW):</label>
                <textarea
                  required
                  rows={2}
                  value={newAddrFull}
                  onChange={(e) => setNewAddrFull(e.target.value)}
                  placeholder="Jl. Senopati No. 45, Kebayoran Baru"
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kota / Kabupaten:</label>
                  <input
                    type="text"
                    required
                    value={newAddrCity}
                    onChange={(e) => setNewAddrCity(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kode Pos:</label>
                  <input
                    type="text"
                    required
                    value={newAddrPostal}
                    onChange={(e) => setNewAddrPostal(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-2.5 rounded-xl text-xs shadow-md mt-2"
              >
                Simpan Alamat
              </button>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
