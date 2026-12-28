import React, { useMemo, useState } from "react";
import {
  Star,
  MessageSquare,
  ShieldCheck,
  Search,
  Trash2,
  Send,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatSafeDateTime } from "../../utils/timeFormat";

export const AdminRatingsPanel: React.FC = () => {
  const { reviews, products, adminReplyReview, deleteReview, addNotification } = useApp();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [replyStatusFilter, setReplyStatusFilter] = useState<"all" | "unreplied" | "replied">("all");
  const [starFilter, setStarFilter] = useState<number | "all">("all");

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState<string>("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const productNameMap = useMemo(() => {
    const map = new Map<string, string>();
    map.set("store-overall", "Layanan & Outlet CoffeeVerse");
    products.forEach((p) => map.set(p.id, p.name));
    return map;
  }, [products]);

  const metrics = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / total : 5.0;
    const unreplied = reviews.filter((r) => !r.adminReply?.comment).length;
    const fiveStars = reviews.filter((r) => Math.round(r.rating) === 5).length;
    return { total, avg, unreplied, fiveStars };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews
      .filter((r) => {
        if (replyStatusFilter === "unreplied" && r.adminReply?.comment) return false;
        if (replyStatusFilter === "replied" && !r.adminReply?.comment) return false;
        if (starFilter !== "all" && Math.round(r.rating) !== starFilter) return false;
        if (!q) return true;
        const pName = (r.productName || productNameMap.get(r.productId) || "").toLowerCase();
        return (
          r.userName.toLowerCase().includes(q) ||
          r.comment.toLowerCase().includes(q) ||
          pName.includes(q) ||
          (r.adminReply?.comment || "").toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [reviews, replyStatusFilter, starFilter, searchQuery, productNameMap]);

  const handleOpenReply = (reviewId: string, existingReply?: string) => {
    if (activeReplyId === reviewId) {
      setActiveReplyId(null);
      setReplyDraft("");
      return;
    }
    setActiveReplyId(reviewId);
    setReplyDraft(existingReply || "");
  };

  const handleSendReply = (reviewId: string) => {
    const trimmed = replyDraft.trim();
    if (!trimmed) return;
    adminReplyReview(reviewId, trimmed);
    addNotification({
      title: "Balasan Admin Terkirim",
      message: "Balasan komentar pelanggan telah diperbarui secara real-time.",
      type: "success",
    });
    setActiveReplyId(null);
    setReplyDraft("");
  };

  const handleConfirmDelete = (reviewId: string) => {
    deleteReview(reviewId);
    addNotification({
      title: "Ulasan Dihapus",
      message: "Ulasan pelanggan berhasil dihapus dari daftar.",
      type: "info",
    });
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Total Ulasan Masuk
          </p>
          <p className="text-2xl font-mono tabular-nums font-bold text-zinc-900 dark:text-white mt-1.5">
            {metrics.total}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Rata-Rata Rating
          </p>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <p className="text-2xl font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
              {metrics.avg.toFixed(1)}
            </p>
            <span className="text-xs text-zinc-400 font-mono">/ 5.0</span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Menunggu Balasan
          </p>
          <p className="text-2xl font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400 mt-1.5">
            {metrics.unreplied}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Ulasan Bintang 5
          </p>
          <p className="text-2xl font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400 mt-1.5">
            {metrics.fiveStars}
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pengulas, komentar, atau produk..."
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "unreplied", label: `Belum Dibalas (${metrics.unreplied})` },
                { id: "replied", label: "Sudah Dibalas" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReplyStatusFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  replyStatusFilter === opt.id
                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={starFilter}
            onChange={(e) =>
              setStarFilter(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-amber-500"
          >
            <option value="all">Semua Bintang</option>
            <option value="5">5 Bintang</option>
            <option value="4">4 Bintang</option>
            <option value="3">3 Bintang</option>
            <option value="2">2 Bintang</option>
            <option value="1">1 Bintang</option>
          </select>
        </div>
      </div>

      {/* Reviews Moderation & Reply List */}
      {filteredReviews.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Tidak ada ulasan yang cocok dengan filter saat ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((rev) => {
            const productLabel =
              rev.productName ||
              productNameMap.get(rev.productId) ||
              "Layanan & Outlet CoffeeVerse";
            const isReplying = activeReplyId === rev.id;
            const isConfirmingDelete = confirmDeleteId === rev.id;

            return (
              <div
                key={rev.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <img
                      src={rev.userAvatar}
                      alt={rev.userName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover bg-zinc-200 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                          {rev.userName}
                        </span>
                        <span className="text-xs text-zinc-400">·</span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {rev.userId === "guest" ? "Tamu Tanpa Login" : "Member Terdaftar"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-medium text-amber-700 dark:text-amber-400">
                          {productLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{formatSafeDateTime(rev.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i <= rev.rating
                              ? "fill-amber-500 text-amber-500"
                              : "text-zinc-300 dark:text-zinc-700"
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-xs font-mono tabular-nums font-bold text-zinc-800 dark:text-zinc-200">
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>

                    {rev.adminReply ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Dibalas
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        <Clock className="w-3.5 h-3.5" />
                        Belum dibalas
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {rev.comment}
                </p>

                {/* Existing Admin Reply */}
                {rev.adminReply && (
                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{rev.adminReply.authorName || "Barista Admin CoffeeVerse"}</span>
                      <span aria-hidden="true" className="text-amber-500/60">·</span>
                      <span className="font-mono font-normal text-zinc-500 dark:text-zinc-400">
                        {formatSafeDateTime(rev.adminReply.repliedAt)}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {rev.adminReply.comment}
                    </p>
                  </div>
                )}

                {/* Action Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleOpenReply(rev.id, rev.adminReply?.comment)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-amber-500 text-white dark:text-zinc-950 font-semibold hover:opacity-90 transition-opacity"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{rev.adminReply ? "Edit Balasan" : "Balas Komentar"}</span>
                    </button>
                    <span className="text-xs font-mono tabular-nums text-zinc-400">
                      {rev.helpfulVotes} suara membantu
                    </span>
                  </div>

                  {!isConfirmingDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(rev.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline px-2 py-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-rose-600 dark:text-rose-400 font-medium">
                        Hapus ulasan ini?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(rev.id)}
                        className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-500"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>

                {/* Reply Composer */}
                {isReplying && (
                  <div className="pt-2 space-y-2">
                    <textarea
                      rows={3}
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      placeholder="Tulis balasan profesional atas ulasan pelanggan ini..."
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveReplyId(null);
                          setReplyDraft("");
                        }}
                        className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-300"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendReply(rev.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Simpan Balasan</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
