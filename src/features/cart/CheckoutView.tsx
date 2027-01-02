import React, { useState } from "react";
import {
  MapPin,
  Truck,
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Plus,
  AlertCircle,
  X,
  Smartphone,
  Award,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Address, Order } from "../../types";

export const CheckoutView: React.FC = () => {
  const { user, cart, appliedCoupon, placeOrder, setCurrentView, formatPrice, addAddress } = useApp();

  const subtotal = cart.reduce((acc, ci) => acc + ci.selectedPrice * ci.quantity, 0);

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "percentage") {
      discountAmount = (subtotal * appliedCoupon.value) / 100;
      if (appliedCoupon.maxDiscount && discountAmount > appliedCoupon.maxDiscount) {
        discountAmount = appliedCoupon.maxDiscount;
      }
    } else if (appliedCoupon.type === "fixed") {
      discountAmount = appliedCoupon.value;
    }
  }

  const shippingFee = appliedCoupon?.type === "free_shipping" ? 0 : 15000;
  const taxAmount = Math.round(subtotal * 0.11);
  const prePointsTotal = Math.max(0, subtotal + shippingFee + taxAmount - discountAmount);

  // Reward Points Redemption (1 Pt = Rp 100)
  const availablePoints = user ? Math.max(0, user.rewardPoints || 0) : 0;
  const maxUsablePoints = Math.min(availablePoints, Math.floor(prePointsTotal / 100));
  const [useRewardPoints, setUseRewardPoints] = useState(false);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);

  const actualPointsUsed = useRewardPoints ? Math.min(pointsToRedeem, maxUsablePoints) : 0;
  const pointsDiscountAmount = actualPointsUsed * 100;
  const grandTotal = Math.max(0, prePointsTotal - pointsDiscountAmount);
  const estimatedPointsEarned = Math.floor(grandTotal / 1000);

  // Address State
  const primaryAddress = user?.addresses.find((a) => a.isPrimary) || user?.addresses[0] || {
    id: "addr-default",
    label: "Rumah Utama",
    recipientName: user?.name || "Pelanggan CoffeeVerse",
    phone: user?.phone || "+62 812-0000-0000",
    fullAddress: "Jl. Senopati No. 42, Kebayoran Baru",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    postalCode: "12190",
    isPrimary: true,
  };

  const [selectedAddress, setSelectedAddress] = useState<Address>(primaryAddress);
  React.useEffect(() => {
    if (user?.addresses && user.addresses.length > 0 && selectedAddress.id === "addr-default") {
      setSelectedAddress(user.addresses.find((a) => a.isPrimary) || user.addresses[0]);
    }
  }, [user?.addresses, selectedAddress.id]);

  const [selectedCourier, setSelectedCourier] = useState("CoffeeVerse Express Instant (30 Menit)");
  const [paymentMethod, setPaymentMethod] = useState<Order["paymentMethod"]>("QRIS");
  const [notes, setNotes] = useState("");

  // Payment QRIS Popup Modal State
  const [showQrisModal, setShowQrisModal] = useState(false);
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);

  // New Address Modal State
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [newAddrLabel, setNewAddrLabel] = useState("Rumah / Kantor");
  const [newAddrFull, setNewAddrFull] = useState("");
  const [newAddrCity, setNewAddrCity] = useState("Jakarta Selatan");

  const handlePlaceOrderClick = () => {
    if (paymentMethod === "QRIS") {
      setShowQrisModal(true);
    } else {
      executeOrderPlacement();
    }
  };

  const executeOrderPlacement = () => {
    setIsProcessingOrder(true);
    setTimeout(() => {
      placeOrder(selectedAddress, paymentMethod, selectedCourier, notes, actualPointsUsed);
      setIsProcessingOrder(false);
      setShowQrisModal(false);
      setCurrentView("order-tracking");
    }, 900);
  };

  const handleCreateNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAddrFull.trim()) {
      addAddress({
        label: newAddrLabel,
        recipientName: user?.name || "Pelanggan",
        phone: user?.phone || "+62 812-0000-0000",
        fullAddress: newAddrFull,
        city: newAddrCity,
        province: "DKI Jakarta",
        postalCode: "12190",
        isPrimary: false,
      });
      setShowAddAddressModal(false);
      setNewAddrFull("");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display">
          Pengiriman & Pembayaran
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Lengkapi alamat tujuan pengiriman dan pilih metode pembayaran favorit Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form: Address, Courier, Payment */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Address Selection */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-500" />
                Alamat Pengiriman
              </h2>
              <button
                onClick={() => setShowAddAddressModal(true)}
                className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Alamat Baru
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {user?.addresses.map((addr) => (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddress(addr)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    selectedAddress.id === addr.id
                      ? "border-amber-500 bg-amber-500/10 shadow-sm"
                      : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-zinc-900 dark:text-white">{addr.label}</span>
                    {selectedAddress.id === addr.id && (
                      <CheckCircle className="w-4 h-4 text-amber-500 fill-amber-500" />
                    )}
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">{addr.recipientName} ({addr.phone})</p>
                  <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2">{addr.fullAddress}, {addr.city}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Courier Selection */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <Truck className="w-4 h-4 text-amber-500" />
              Pilih Layanan Kurir Pengiriman
            </h2>

            <div className="space-y-2">
              {[
                { name: "CoffeeVerse Express Instant (30 Menit)", price: "Rp 15.000", badge: "DIREKOMENDASIKAN" },
                { name: "GrabExpress / GoSend Same Day", price: "Rp 20.000", badge: "FAST DELIVERY" },
                { name: "JNE YES / SiCepat Best (Biji Kopi Outer City)", price: "Rp 18.000", badge: "OUTER CITY" },
              ].map((cour) => (
                <div
                  key={cour.name}
                  onClick={() => setSelectedCourier(cour.name)}
                  className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                    selectedCourier === cour.name
                      ? "border-amber-500 bg-amber-500/10"
                      : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      checked={selectedCourier === cour.name}
                      onChange={() => setSelectedCourier(cour.name)}
                      className="accent-amber-500"
                    />
                    <div>
                      <p className="font-bold text-xs text-zinc-900 dark:text-white">{cour.name}</p>
                      <span className="text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-extrabold px-2 py-0.5 rounded">
                        {cour.badge}
                      </span>
                    </div>
                  </div>
                  <span className="font-black text-xs text-zinc-900 dark:text-white">{cour.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <CreditCard className="w-4 h-4 text-amber-500" />
              Metode Pembayaran
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {[
                { id: "QRIS", label: "QRIS All Payment", icon: "📱", desc: "GoPay, OVO, ShopeePay, BCA" },
                { id: "GoPay", label: "GoPay / E-Wallet", icon: "🟢", desc: "Instant e-money" },
                { id: "Bank Transfer", label: "Virtual Account Bank", icon: "🏦", desc: "BCA, Mandiri, BRI, BNI" },
                { id: "Credit Card", label: "Kartu Kredit/Debit", icon: "💳", desc: "Visa & Mastercard" },
                { id: "COD", label: "COD (Bayar di Tempat)", icon: "💵", desc: "Tunai saat kurir tiba" },
              ].map((pm) => (
                <div
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id as any)}
                  className={`p-3.5 rounded-2xl border cursor-pointer space-y-1 transition-all ${
                    paymentMethod === pm.id
                      ? "border-amber-500 bg-amber-500/10 font-bold"
                      : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                  }`}
                >
                  <span className="text-lg">{pm.icon}</span>
                  <p className="font-extrabold text-zinc-900 dark:text-white">{pm.label}</p>
                  <p className="text-[10px] text-zinc-500">{pm.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Order Notes */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-2">
            <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Catatan Khusus untuk Barista/Kurir:</label>
            <input
              type="text"
              placeholder="Contoh: Es batu dipisah, titip di sekuriti lobby..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Right Order Summary & Confirm */}
        <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-display border-b border-zinc-100 dark:border-zinc-800 pb-3">
            Ringkasan Pesanan ({cart.length})
          </h2>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cart.map((ci) => (
              <div key={ci.id} className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">{ci.product.name}</p>
                  <p className="text-[10px] text-zinc-500">Qty: {ci.quantity}x</p>
                </div>
                <span className="font-extrabold text-zinc-800 dark:text-zinc-200">
                  {formatPrice(ci.selectedPrice * ci.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Reward Points Redemption */}
          {user && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white">Gunakan Reward Points</p>
                    <p className="text-[10px] text-zinc-500">
                      Saldo: <strong className="text-amber-600 dark:text-amber-400">{availablePoints} Pts</strong> (1 Pt = Rp 100)
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={useRewardPoints}
                  disabled={maxUsablePoints <= 0}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setUseRewardPoints(checked);
                    if (checked) {
                      setPointsToRedeem(maxUsablePoints);
                    } else {
                      setPointsToRedeem(0);
                    }
                  }}
                  className="w-4 h-4 accent-amber-500 cursor-pointer disabled:opacity-40"
                />
              </div>

              {useRewardPoints && maxUsablePoints > 0 && (
                <div className="space-y-1.5 pt-1 border-t border-amber-500/20">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-600 dark:text-zinc-300">Poin dipakai: <strong>{actualPointsUsed} Pts</strong></span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">-{formatPrice(pointsDiscountAmount)}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={maxUsablePoints}
                    value={Math.min(pointsToRedeem || maxUsablePoints, maxUsablePoints)}
                    onChange={(e) => setPointsToRedeem(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              )}
            </div>
          )}

          <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex justify-between">
              <span>Subtotal Produk</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatPrice(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-500 font-bold">
                <span>Diskon Promo</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            {pointsDiscountAmount > 0 && (
              <div className="flex justify-between text-emerald-500 font-bold">
                <span>Tukar {actualPointsUsed} Reward Points</span>
                <span>-{formatPrice(pointsDiscountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Biaya Kurir Express</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatPrice(shippingFee)}</span>
            </div>
            <div className="flex justify-between">
              <span>PPN (11%)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatPrice(taxAmount)}</span>
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-baseline text-zinc-900 dark:text-white font-black text-base">
              <span>Total Pembayaran</span>
              <span className="text-amber-600 dark:text-amber-400">{formatPrice(grandTotal)}</span>
            </div>
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold text-right">
              + Estimasi perolehan +{estimatedPointsEarned} Reward Points
            </p>
          </div>

          <button
            onClick={handlePlaceOrderClick}
            disabled={isProcessingOrder}
            className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black py-4 rounded-2xl text-xs transition-all shadow-xl flex items-center justify-center gap-2"
          >
            <span>{isProcessingOrder ? "Memproses Pesanan..." : "Bayar & Buat Pesanan Sekarang"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* QRIS Payment Simulation Modal */}
      {showQrisModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-sm w-full border border-zinc-200 dark:border-zinc-800 p-6 text-center space-y-5 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <span className="font-extrabold text-zinc-900 dark:text-white text-sm">Pembayaran QRIS</span>
              <button onClick={() => setShowQrisModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-amber-500/40 inline-block">
              <QrCode className="w-36 h-36 mx-auto text-amber-400" />
              <span className="text-[10px] text-zinc-400 font-mono mt-2 block">
                NMID: ID1020268892019
              </span>
            </div>

            <div>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
                Total Biaya: <span className="text-amber-600 dark:text-amber-400 text-base font-black">{formatPrice(grandTotal)}</span>
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">Buka aplikasi e-wallet Anda dan scan QRIS di atas untuk verifikasi instan.</p>
            </div>

            <button
              onClick={executeOrderPlacement}
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black py-3 rounded-2xl text-xs shadow-lg"
            >
              Simulasi Selesaikan Pembayaran
            </button>
          </div>
        </div>
      )}

      {/* Add New Address Modal */}
      {showAddAddressModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm">Tambah Alamat Baru</h3>
              <button onClick={() => setShowAddAddressModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewAddress} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Label Alamat:</label>
                <input
                  type="text"
                  required
                  placeholder="Rumah, Kantor, Apartemen..."
                  value={newAddrLabel}
                  onChange={(e) => setNewAddrLabel(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Alamat Lengkap:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Jl. Sudirman, No., RT/RW, Kecamatan..."
                  value={newAddrFull}
                  onChange={(e) => setNewAddrFull(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kota / Kabupaten:</label>
                <input
                  type="text"
                  required
                  value={newAddrCity}
                  onChange={(e) => setNewAddrCity(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs shadow-md mt-2"
              >
                Simpan Alamat
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
