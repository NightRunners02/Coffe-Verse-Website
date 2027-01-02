import React from "react";
import { Printer, X, MapPin, Phone, CheckCircle2, Award } from "lucide-react";
import { Order } from "../../types";

interface InvoiceModalProps {
  order: Order;
  formatPrice: (amount: number) => string;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  order,
  formatPrice,
  onClose,
}) => {
  const formattedDate = (() => {
    const parsed = new Date(order.createdAt);
    if (Number.isNaN(parsed.getTime())) return order.createdAt;
    return parsed.toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });
  })();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-stone-900 rounded-2xl max-w-3xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto">
        {/* Action Bar (hidden when printing) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-stone-100 border-b border-stone-200">
          <div>
            <h2 className="font-display text-base font-semibold text-stone-900">
              Pratinjau Invoice Resmi
            </h2>
            <p className="text-xs text-stone-500">
              Klik Cetak / Simpan PDF untuk mencetak atau mengunduh faktur pesanan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup invoice"
              className="p-2 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div id="printable-invoice-area" className="p-6 sm:p-10 space-y-8 bg-white text-stone-900">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-stone-200 pb-6">
            <div className="space-y-1.5">
              <p className="font-display text-2xl font-bold tracking-tight text-stone-900">
                Coffee<span className="text-amber-700">Verse</span>
              </p>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                Specialty Roastery & Boutique Cafe
              </p>
              <p className="text-xs text-stone-600 flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan
              </p>
              <p className="text-xs text-stone-600 flex items-center gap-1.5 font-mono">
                <Phone className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                (021) 7280-9988 · billing@coffeeverse.com
              </p>
            </div>

            <div className="sm:text-right space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                INVOICE PESANAN
              </p>
              <p className="font-mono text-lg font-bold text-stone-900">
                #{order.orderNumber}
              </p>
              <p className="text-xs text-stone-500">Tanggal: {formattedDate}</p>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Pembayaran: {order.paymentStatus} ({order.paymentMethod})
              </div>
            </div>
          </div>

          {/* Customer & Shipping Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                Ditagihkan Kepada
              </p>
              <p className="font-semibold text-sm text-stone-900">{order.customerName}</p>
              <p className="text-stone-600">{order.customerEmail}</p>
              <p className="text-stone-600 font-mono">{order.customerPhone}</p>
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                Alamat & Pengiriman
              </p>
              <p className="font-semibold text-sm text-stone-900">
                {order.shippingAddress.recipientName} ({order.shippingAddress.label})
              </p>
              <p className="text-stone-600 leading-relaxed">
                {order.shippingAddress.fullAddress}, {order.shippingAddress.city},{" "}
                {order.shippingAddress.province} {order.shippingAddress.postalCode}
              </p>
              <p className="text-stone-600">
                Kurir: <span className="font-medium text-stone-800">{order.courier}</span> · Resi:{" "}
                <span className="font-mono font-semibold text-stone-900">
                  {order.trackingNumber}
                </span>
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-stone-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4 font-semibold">Item & Kustomisasi</th>
                  <th className="py-3 px-3 font-semibold text-center">Qty</th>
                  <th className="py-3 px-4 font-semibold text-right">Harga Satuan</th>
                  <th className="py-3 px-4 font-semibold text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {order.items.map((item) => {
                  const customParts = [
                    item.customization?.size,
                    item.customization?.milkType,
                    item.customization?.sugarLevel,
                    item.customization?.grindSize,
                  ].filter(Boolean);

                  return (
                    <tr key={item.id}>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-stone-900">{item.product.name}</p>
                        {customParts.length > 0 && (
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            {customParts.join(" · ")}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-700">
                        {formatPrice(item.selectedPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-stone-900">
                        {formatPrice(item.selectedPrice * item.quantity)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary & Reward Points */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <div className="sm:col-span-6 space-y-2 text-xs">
              {order.notes && (
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1">
                    Catatan Pesanan
                  </p>
                  <p className="text-stone-700">{order.notes}</p>
                </div>
              )}

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-amber-900">
                <Award className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Reward Points diperoleh dari transaksi ini:{" "}
                  <strong className="font-mono">+{order.pointsEarned} Pts</strong>
                </span>
              </div>
            </div>

            <div className="sm:col-span-6 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal Produk</span>
                <span className="font-mono tabular-nums font-medium text-stone-900">
                  {formatPrice(order.subtotal)}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Diskon Voucher</span>
                  <span className="font-mono tabular-nums">
                    -{formatPrice(order.discountAmount)}
                  </span>
                </div>
              )}
              {Boolean(order.pointsDiscountAmount && order.pointsDiscountAmount > 0) && (
                <div className="flex justify-between text-amber-700 font-medium">
                  <span>Penukaran Reward Points ({order.pointsUsed} Pts)</span>
                  <span className="font-mono tabular-nums">
                    -{formatPrice(order.pointsDiscountAmount || 0)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Biaya Pengiriman</span>
                <span className="font-mono tabular-nums font-medium text-stone-900">
                  {order.shippingFee === 0 ? "GRATIS" : formatPrice(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>PPN (11%)</span>
                <span className="font-mono tabular-nums font-medium text-stone-900">
                  {formatPrice(order.taxAmount)}
                </span>
              </div>
              <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline text-sm font-bold text-stone-900">
                <span>Total Dibayar</span>
                <span className="font-mono tabular-nums text-base text-amber-700">
                  {formatPrice(order.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-stone-200 text-center text-[11px] text-stone-400">
            Terima kasih telah menikmati sajian CoffeeVerse Elite Roastery. Dokumen ini sah sebagai
            bukti transaksi elektronik.
          </div>
        </div>
      </div>
    </div>
  );
};
