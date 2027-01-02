import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock, MapPin, Package, Printer } from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { findOrderById } from "../../../services/orders/orderService";
import { InvoiceModal } from "../../../components/shared/InvoiceModal";
import { NotFoundPage } from "../../public/not-found/NotFoundPage";
import type { OrderStatus } from "../../../types";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Processing",
  "Packed",
  "Shipped",
  "Delivered",
  "Completed",
  "Cancelled",
  "Refunded",
];

export const AdminOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { allOrders, updateOrderStatus, formatPrice, addNotification } = useApp();
  const [showInvoice, setShowInvoice] = useState(false);

  const order = findOrderById(allOrders, id);

  if (!order) {
    return (
      <NotFoundPage
        title="Pesanan Tidak Ditemukan"
        description={`Nomor atau ID pesanan "${id || ""}" tidak ditemukan.`}
        backTo="/admin/orders"
        backLabel="Kembali ke Daftar Pesanan"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-amber-700 dark:hover:text-amber-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Manajemen Pesanan</span>
          </Link>
          <h1 className="text-2xl font-display font-bold text-stone-900 dark:text-white font-mono">
            {order.orderNumber}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={order.orderStatus}
            onChange={(e) => {
              const nextStatus = e.target.value as OrderStatus;
              updateOrderStatus(order.id, nextStatus);
              addNotification({
                title: "Status Diperbarui",
                message: `Pesanan ${order.orderNumber} diubah menjadi ${nextStatus}.`,
                type: "success",
              });
            }}
            className="rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 px-3.5 py-2 text-xs font-bold text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowInvoice(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 text-xs font-bold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-stone-900 dark:text-white inline-flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-500" />
              Item Pesanan ({order.items.length})
            </h2>
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.product.thumbnail}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover bg-stone-100"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-stone-900 dark:text-white truncate">
                        {item.product.name}
                      </p>
                      <p className="text-stone-500">
                        {item.quantity} × {formatPrice(item.selectedPrice)}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-stone-900 dark:text-white shrink-0">
                    {formatPrice(item.selectedPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-200 dark:border-stone-800 pt-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-500">
                <span>Ongkos Kirim</span>
                <span className="font-mono">{formatPrice(order.shippingFee)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Diskon</span>
                  <span className="font-mono">-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-stone-900 dark:text-white pt-2">
                <span>Total Bayar</span>
                <span className="font-mono text-amber-700 dark:text-amber-400">
                  {formatPrice(order.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-stone-900 dark:text-white inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              Linimasa Pesanan
            </h2>
            <div className="space-y-3">
              {order.timeline.map((step, i) => (
                <div key={`${step.status}-${i}`} className="flex items-start gap-3 text-xs">
                  <CheckCircle2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      step.completed ? "text-emerald-500" : "text-stone-300 dark:text-stone-700"
                    }`}
                  />
                  <div>
                    <p className="font-bold text-stone-900 dark:text-white">
                      {step.status} · <span className="font-mono text-stone-400 font-normal">{step.time}</span>
                    </p>
                    <p className="text-stone-500">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Customer & Shipping */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-2 text-xs">
            <h2 className="font-bold uppercase tracking-wider text-stone-500 mb-2">Pelanggan</h2>
            <p className="text-sm font-bold text-stone-900 dark:text-white">{order.customerName}</p>
            <p className="text-stone-500">{order.customerEmail}</p>
            <p className="text-stone-500 font-mono">{order.customerPhone}</p>
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-2 text-xs">
            <h2 className="font-bold uppercase tracking-wider text-stone-500 inline-flex items-center gap-1.5 mb-1">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              Pengiriman
            </h2>
            <p className="font-semibold text-stone-900 dark:text-white">{order.courier}</p>
            <p className="font-mono text-stone-500">Resi: {order.trackingNumber || "-"}</p>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed pt-1">
              {order.shippingAddress.fullAddress}, {order.shippingAddress.city},{" "}
              {order.shippingAddress.province} {order.shippingAddress.postalCode}
            </p>
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-2 text-xs">
            <h2 className="font-bold uppercase tracking-wider text-stone-500 mb-1">Pembayaran</h2>
            <p className="font-semibold text-stone-900 dark:text-white">{order.paymentMethod}</p>
            <p className="text-stone-500">
              Status: <span className="font-bold text-amber-700 dark:text-amber-400">{order.paymentStatus}</span>
            </p>
          </div>
        </div>
      </div>

      {showInvoice && (
        <InvoiceModal
          order={order}
          formatPrice={formatPrice}
          onClose={() => setShowInvoice(false)}
        />
      )}
    </div>
  );
};
