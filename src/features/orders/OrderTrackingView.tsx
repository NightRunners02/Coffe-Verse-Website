import React from "react";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Download,
  Phone,
  ShieldCheck,
  ArrowLeft,
  Coffee,
  Printer,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { InvoiceModal } from "../../components/shared/InvoiceModal";

export const OrderTrackingView: React.FC = () => {
  const { orders, selectedOrderId, setCurrentView, formatPrice } = useApp();
  const [showInvoiceModal, setShowInvoiceModal] = React.useState(false);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  if (!activeOrder) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <Package className="w-16 h-16 text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Belum Ada Pesanan Aktif</h2>
        <p className="text-xs text-zinc-500">Silakan lakukan pemesanan di katalog menu kami.</p>
        <button
          onClick={() => setCurrentView("menu")}
          className="bg-amber-500 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs"
        >
          Lihat Menu
        </button>
      </div>
    );
  }

  const handleDownloadInvoice = () => {
    setShowInvoiceModal(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        onClick={() => setCurrentView("user-dashboard")}
        className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-amber-500 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Dashboard Pesanan
      </button>

      {/* Header Banner */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <span className="bg-amber-500 text-zinc-950 text-xs font-black px-3 py-1 rounded-full uppercase">
              STATUS: {activeOrder.orderStatus}
            </span>
            <span className="text-xs font-mono text-zinc-500">ID: {activeOrder.orderNumber}</span>
          </div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-white font-display mt-2">
            Pelacakan Pesanan CoffeeVerse
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Nomor Resi Kurir: <strong className="text-amber-600 dark:text-amber-400">{activeOrder.trackingNumber}</strong> ({activeOrder.courier})
          </p>
        </div>

        <button
          onClick={handleDownloadInvoice}
          className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 hover:opacity-90 transition-opacity self-start md:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Invoice / PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Progress Timeline */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6 shadow-sm">
          <h2 className="text-base font-extrabold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            Status Realtime Perjalanan Kopi
          </h2>

          <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-zinc-200 dark:before:bg-zinc-800">
            {activeOrder.timeline.map((item, index) => (
              <div key={index} className="relative flex items-start gap-4 z-10">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                    item.completed
                      ? "bg-amber-500 text-zinc-950 shadow-md"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-300 dark:border-zinc-700"
                  }`}
                >
                  {item.completed ? <CheckCircle className="w-4 h-4" /> : index + 1}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className={`text-xs font-bold ${item.completed ? "text-zinc-900 dark:text-white" : "text-zinc-400"}`}>
                      {item.status}
                    </p>
                    <span className="text-[10px] text-zinc-400 font-mono">({item.time})</span>
                  </div>
                  <p className="text-xs text-zinc-500">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Courier Card */}
          <div className="mt-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center font-black">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-white">Kurir CoffeeVerse Express</p>
                <p className="text-[11px] text-zinc-500">Rizky Ardiansyah (B 4892 SH)</p>
              </div>
            </div>
            <a
              href="tel:+628129990001"
              className="bg-amber-500 text-zinc-950 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Hubungi</span>
            </a>
          </div>
        </div>

        {/* Right: Items Breakdown & Delivery Info */}
        <div className="lg:col-span-5 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-500" /> Alamat Tujuan
            </h3>
            <div className="text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
              <p className="font-bold">{activeOrder.shippingAddress.recipientName} ({activeOrder.shippingAddress.phone})</p>
              <p className="text-zinc-500">{activeOrder.shippingAddress.fullAddress}, {activeOrder.shippingAddress.city}</p>
            </div>
          </div>

          {/* Items Summary */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
              <Coffee className="w-4 h-4 text-amber-500" /> Rincian Dipesan
            </h3>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {activeOrder.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs border-b border-zinc-100 dark:border-zinc-800 pb-2">
                  <div className="space-y-0.5">
                    <p className="font-bold text-zinc-900 dark:text-white">{item.product.name}</p>
                    <p className="text-[10px] text-zinc-400">Qty: {item.quantity}x @ {formatPrice(item.selectedPrice)}</p>
                  </div>
                  <span className="font-extrabold text-amber-600 dark:text-amber-400">
                    {formatPrice(item.selectedPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 text-xs space-y-1.5 text-zinc-600 dark:text-zinc-400">
              <div className="flex justify-between">
                <span>Metode Pembayaran:</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{activeOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Status Bayar:</span>
                <span className="font-extrabold text-emerald-500">{activeOrder.paymentStatus}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 font-black text-sm text-zinc-900 dark:text-white">
                <span>Total Biaya:</span>
                <span className="text-amber-600 dark:text-amber-400">{formatPrice(activeOrder.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showInvoiceModal && (
        <InvoiceModal
          order={activeOrder}
          formatPrice={formatPrice}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
};
