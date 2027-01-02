import React, { useState } from "react";
import { Trash2, ShoppingBag, ArrowRight, Ticket, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useApp } from "../../context/AppContext";

export const CartView: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    setCurrentView,
    formatPrice,
  } = useApp();

  const [couponInput, setCouponInput] = useState("");
  const [couponMessage, setCouponMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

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

  const shippingFee = appliedCoupon?.type === "free_shipping" ? 0 : subtotal > 0 ? 15000 : 0;
  const taxAmount = Math.round(subtotal * 0.11);
  const grandTotal = Math.max(0, subtotal + shippingFee + taxAmount - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    if (res.success) {
      setCouponMessage({ type: "success", text: res.message });
      setCouponInput("");
    } else {
      setCouponMessage({ type: "error", text: res.message });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display">
            Keranjang Belanja ({cart.length})
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Periksa kembali pesanan minuman dan biji kopi Anda sebelum melakukan checkout.
          </p>
        </div>
        {cart.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-rose-600 dark:text-rose-400 font-bold hover:underline flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Kosongkan Keranjang
          </button>
        )}
      </div>

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={item.product.thumbnail}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-2xl object-cover shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-amber-600 uppercase">
                      {item.product.categorySlug}
                    </span>
                    <h3 className="font-bold text-zinc-900 dark:text-white text-sm">
                      {item.product.name}
                    </h3>
                    <p className="text-xs font-black text-zinc-900 dark:text-white">
                      {formatPrice(item.selectedPrice)}
                    </p>

                    {/* Customizations tags */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {item.customization.sugarLevel && (
                        <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-medium px-2 py-0.5 rounded-md">
                          Gula: {item.customization.sugarLevel}
                        </span>
                      )}
                      {item.customization.milkType && (
                        <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-medium px-2 py-0.5 rounded-md">
                          Susu: {item.customization.milkType}
                        </span>
                      )}
                      {item.customization.grindSize && (
                        <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-medium px-2 py-0.5 rounded-md">
                          Gilingan: {item.customization.grindSize}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quantity Controls & Total */}
                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6 pt-2 sm:pt-0 border-t sm:border-0 border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-800">
                    <button
                      onClick={() => updateCartQuantity(item.id, -1)}
                      className="px-2.5 py-1 text-sm font-bold text-zinc-600 dark:text-zinc-300"
                    >
                      -
                    </button>
                    <span className="px-3 text-xs font-extrabold text-zinc-900 dark:text-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQuantity(item.id, 1)}
                      className="px-2.5 py-1 text-sm font-bold text-zinc-600 dark:text-zinc-300"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-zinc-400">Total</p>
                    <p className="text-sm font-black text-amber-600 dark:text-amber-400">
                      {formatPrice(item.selectedPrice * item.quantity)}
                    </p>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-zinc-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Order Summary & Voucher */}
          <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6 shadow-sm">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-display border-b border-zinc-100 dark:border-zinc-800 pb-3">
              Ringkasan Pembayaran
            </h2>

            {/* Voucher Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Ticket className="w-4 h-4 text-amber-500" />
                Voucher Diskon / Promo
              </label>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/30 p-3 rounded-2xl text-xs">
                  <div>
                    <span className="font-extrabold text-amber-700 dark:text-amber-400">
                      Voucher {appliedCoupon.code}
                    </span>
                    <p className="text-[10px] text-zinc-500">{appliedCoupon.description}</p>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-bold text-rose-500 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Masukkan kode COFFEEVERSE20"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold px-3 py-2 rounded-xl text-xs hover:opacity-90 transition-opacity"
                  >
                    Pasang
                  </button>
                </form>
              )}

              {couponMessage && (
                <p
                  className={`text-[11px] font-semibold ${
                    couponMessage.type === "success" ? "text-emerald-500" : "text-rose-500"
                  }`}
                >
                  {couponMessage.text}
                </p>
              )}
            </div>

            {/* Subtotal Calculation Breakdown */}
            <div className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex justify-between">
                <span>Subtotal Produk ({cart.length})</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatPrice(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Diskon Voucher</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Estimasi Ongkos Kirim</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">
                  {shippingFee === 0 ? "GRATIS" : formatPrice(shippingFee)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Pajak PPN (11%)</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatPrice(taxAmount)}</span>
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-baseline text-zinc-900 dark:text-white font-black text-base">
                <span>Total Biaya</span>
                <span className="text-amber-600 dark:text-amber-400">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <button
              onClick={() => setCurrentView("checkout")}
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black py-3.5 rounded-2xl text-xs transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <span>Lanjut ke Pembayaran (Checkout)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4">
          <ShoppingBag className="w-16 h-16 text-amber-500 mx-auto" />
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Keranjang Anda Masih Kosong</h2>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Yuk pilih racikan kopi segar dan camilan favorit Anda di katalog menu kami!
          </p>
          <button
            onClick={() => setCurrentView("menu")}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-6 py-2.5 rounded-2xl text-xs"
          >
            Mulai Belanja Kopi
          </button>
        </div>
      )}
    </div>
  );
};
