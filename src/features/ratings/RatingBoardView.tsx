import React, { useMemo, useState } from "react";
import {
  Star,
  ThumbsUp,
  Send,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatSafeDateTime } from "../../utils/timeFormat";

const STAR_LABELS: Record<number, string> = {
  1: "Kurang Memuaskan",
  2: "Perlu Ditingkatkan",
  3: "Cukup Baik",
  4: "Sangat Enak",
  5: "Luar Biasa",
};

export const RatingBoardView: React.FC = () => {
  const {
    reviews,
    products,
    addReview,
    adminReplyReview,
    voteHelpful,
    user,
    role,
    setSelectedProductId,
    setCurrentView,
  } = useApp();

  // Filter & Sort state
  const [filterProductId, setFilterProductId] = useState<string>("all");
  const [starFilter, setStarFilter] = useState<number | "all">("all");
  const [sortBy, setSortBy] = useState<"newest" | "helpful" | "highest">("newest");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Public no-login rating form state
  const [targetProductId, setTargetProductId] = useState<string>("store-overall");
  const [guestName, setGuestName] = useState<string>(user?.name || "");
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [commentText, setCommentText] = useState<string>("");
  const [submittedNotice, setSubmittedNotice] = useState<boolean>(false);

  // Admin inline reply state
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState<string>("");

  const productNameMap = useMemo(() => {
    const map = new Map<string, string>();
    map.set("store-overall", "Layanan & Outlet CoffeeVerse");
    products.forEach((p) => map.set(p.id, p.name));
    return map;
  }, [products]);

  const scopedReviews = useMemo(() => {
    if (filterProductId === "all") return reviews;
    return reviews.filter((r) => r.productId === filterProductId);
  }, [reviews, filterProductId]);

  const stats = useMemo(() => {
    const total = scopedReviews.length;
    const sum = scopedReviews.reduce((acc, r) => acc + r.rating, 0);
    const average = total > 0 ? sum / total : 5.0;
    const repliedCount = scopedReviews.filter((r) => Boolean(r.adminReply?.comment)).length;
    const counts = [5, 4, 3, 2, 1].map((star) => {
      const count = scopedReviews.filter((r) => Math.round(r.rating) === star).length;
      return {
        star,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
    return { total, average, repliedCount, counts };
  }, [scopedReviews]);

  const displayedReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedReviews
      .filter((r) => (starFilter === "all" ? true : Math.round(r.rating) === starFilter))
      .filter((r) => {
        if (!q) return true;
        const pName = (r.productName || productNameMap.get(r.productId) || "").toLowerCase();
        return (
          r.userName.toLowerCase().includes(q) ||
          r.comment.toLowerCase().includes(q) ||
          pName.includes(q) ||
          (r.adminReply?.comment || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "helpful") return (b.helpfulVotes || 0) - (a.helpfulVotes || 0);
        if (sortBy === "highest") return b.rating - a.rating;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [scopedReviews, starFilter, sortBy, searchQuery, productNameMap]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const authorName = guestName.trim() || user?.name || "Pengunjung CoffeeVerse";
    const resolvedProductName =
      productNameMap.get(targetProductId) || "Layanan & Outlet CoffeeVerse";

    addReview(targetProductId, selectedRating, commentText.trim(), [], {
      reviewerName: authorName,
      productName: resolvedProductName,
    });

    setCommentText("");
    if (!user) setGuestName("");
    setSelectedRating(5);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 3800);
  };

  const handleReplySubmit = (reviewId: string) => {
    if (!replyDraft.trim()) return;
    adminReplyReview(reviewId, replyDraft.trim());
    setReplyDraft("");
    setReplyTargetId(null);
  };

  const activeStar = hoverRating ?? selectedRating;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      {/* Editorial Header */}
      <header className="border-b border-stone-200 dark:border-stone-800 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400">
            Suara Komunitas & Pelanggan
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-stone-900 dark:text-white leading-[1.1]">
            Rating & Ulasan CoffeeVerse
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 leading-relaxed">
            Bagikan penilaian dan ulasan rasa kopi maupun pelayanan kami secara langsung tanpa perlu login. Tim Barista Admin kami turut menanggapi masukan Anda secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-8 text-sm shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-stone-200 dark:border-stone-800">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-stone-500">Total Ulasan</p>
            <p className="text-2xl font-mono tabular-nums font-semibold text-stone-900 dark:text-white">
              {stats.total}
            </p>
          </div>
          <div className="h-8 w-px bg-stone-200 dark:bg-stone-800" />
          <div>
            <p className="text-[11px] uppercase tracking-wider text-stone-500">Respon Admin</p>
            <p className="text-2xl font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
              {stats.repliedCount}
            </p>
          </div>
        </div>
      </header>

      {/* Main 12-Col Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 4 Cols: Aggregate Score, Distribution, Product Scope */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6">
          <div className="flex items-end justify-between border-b border-stone-100 dark:border-stone-800 pb-5">
            <div>
              <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
                Skor Rata-Rata
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-5xl font-semibold font-mono tabular-nums tracking-tight text-stone-900 dark:text-white">
                  {stats.total > 0 ? stats.average.toFixed(1) : "5.0"}
                </span>
                <span className="text-sm font-mono text-stone-400">/ 5.0</span>
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="flex items-center justify-end gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i <= Math.round(stats.average)
                        ? "fill-amber-500 text-amber-500"
                        : "text-stone-300 dark:text-stone-700"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
                {stats.total} ulasan
              </p>
            </div>
          </div>

          {/* Star Breakdown */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-1">
              <span>Distribusi Bintang</span>
              {starFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setStarFilter("all")}
                  className="text-amber-700 dark:text-amber-400 hover:underline font-medium"
                >
                  Reset
                </button>
              )}
            </div>
            {stats.counts.map((row) => (
              <button
                key={row.star}
                type="button"
                onClick={() => setStarFilter(starFilter === row.star ? "all" : row.star)}
                className={`w-full flex items-center gap-3 text-xs py-1.5 px-2 rounded-lg transition-colors ${
                  starFilter === row.star
                    ? "bg-amber-500/10 text-stone-900 dark:text-white font-semibold"
                    : "hover:bg-stone-100 dark:hover:bg-stone-800/60 text-stone-600 dark:text-stone-400"
                }`}
              >
                <span className="w-8 text-left font-mono tabular-nums">{row.star} ★</span>
                <div className="flex-1 h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-300"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-16 text-right font-mono tabular-nums text-[11px] text-stone-500">
                  {row.count} ({row.percent}%)
                </span>
              </button>
            ))}
          </div>

          {/* Product Filter */}
          <div className="pt-4 border-t border-stone-100 dark:border-stone-800 space-y-2">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
              Filter Berdasarkan Menu / Layanan
            </label>
            <select
              value={filterProductId}
              onChange={(e) => setFilterProductId(e.target.value)}
              className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2.5 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
            >
              <option value="all">Semua Menu & Layanan</option>
              <option value="store-overall">Layanan & Outlet CoffeeVerse</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed pt-2 border-t border-stone-100 dark:border-stone-800">
            Tidak perlu akun untuk menilai. Setiap ulasan langsung tersimpan dan tampil real-time untuk seluruh pengunjung.
          </p>
        </aside>

        {/* Right 8 Cols: Public Submission Form + Live Feed */}
        <section className="lg:col-span-8 space-y-8">
          {/* No-Login Submission Composer */}
          <form
            onSubmit={handleSubmit}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-white">
                  Tulis Rating & Komentar Anda
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  Pilih menu atau pengalaman layanan, beri bintang, lalu kirim ulasan Anda.
                </p>
              </div>
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                {user ? `Masuk sebagai ${user.name}` : "Mode Tamu · Tanpa Login"}
              </span>
            </div>

            {submittedNotice && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 rounded-xl px-4 py-3">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Ulasan Anda berhasil diterbitkan! Terima kasih telah menilai CoffeeVerse.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                  Menu / Objek Penilaian
                </label>
                <select
                  value={targetProductId}
                  onChange={(e) => setTargetProductId(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                >
                  <option value="store-overall">Layanan & Suasana CoffeeVerse</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                  Nama Anda
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Contoh: Bima Pratama (opsional)"
                  maxLength={80}
                  className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                Skor Bintang
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setSelectedRating(star)}
                    aria-label={`Beri ${star} bintang`}
                    className="p-1.5 rounded-lg hover:bg-amber-500/10 transition-colors"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= activeStar
                          ? "fill-amber-500 text-amber-500"
                          : "text-stone-300 dark:text-stone-700"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-medium text-stone-600 dark:text-stone-300">
                  {activeStar}.0 · {STAR_LABELS[activeStar]}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                Komentar & Testimoni
              </label>
              <textarea
                rows={3}
                required
                maxLength={1200}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Ceritakan pengalaman rasa kopi, aroma sangrai, atau pelayanan barista kami..."
                className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600 resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-[11px] text-stone-400 font-mono tabular-nums">
                {commentText.length} / 1200 karakter
              </span>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Rating & Komentar</span>
              </button>
            </div>
          </form>

          {/* Search & Sort Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari komentar, nama pengulas, atau nama kopi..."
                className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "newest" | "helpful" | "highest")}
              className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl px-3.5 py-2.5 text-xs font-medium text-stone-700 dark:text-stone-200 focus:outline-none focus:border-amber-600 shrink-0"
            >
              <option value="newest">Urutkan: Terbaru</option>
              <option value="helpful">Urutkan: Paling Membantu</option>
              <option value="highest">Urutkan: Rating Tertinggi</option>
            </select>
          </div>

          {/* Public Reviews Stream */}
          {displayedReviews.length === 0 ? (
            <div className="py-16 text-center bg-white dark:bg-stone-900 border border-dashed border-stone-200 dark:border-stone-800 rounded-2xl">
              <p className="text-sm text-stone-500 dark:text-stone-400">
                Belum ada ulasan yang cocok dengan filter ini. Jadilah yang pertama menulis ulasan!
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl divide-y divide-stone-200 dark:divide-stone-800 px-6 sm:px-8">
              {displayedReviews.map((rev) => {
                const resolvedTarget =
                  rev.productName ||
                  productNameMap.get(rev.productId) ||
                  "Layanan & Outlet CoffeeVerse";
                const isKnownProduct = products.some((p) => p.id === rev.productId);

                return (
                  <article key={rev.id} className="py-7 space-y-3.5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={rev.userAvatar}
                          alt={rev.userName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover bg-stone-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-stone-900 dark:text-white truncate">
                            {rev.userName}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                            <span>{rev.userId === "guest" ? "Pengunjung Tamu" : "Pelanggan CoffeeVerse"}</span>
                            <span aria-hidden="true">·</span>
                            {isKnownProduct ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedProductId(rev.productId);
                                  setCurrentView("product-detail");
                                }}
                                className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400 hover:underline font-medium"
                              >
                                <span>{resolvedTarget}</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </button>
                            ) : (
                              <span className="font-medium text-stone-700 dark:text-stone-300">
                                {resolvedTarget}
                              </span>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{formatSafeDateTime(rev.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                        <div className="flex items-center gap-0.5" aria-label={`${rev.rating} dari 5 bintang`}>
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i <= rev.rating
                                  ? "fill-amber-500 text-amber-500"
                                  : "text-stone-300 dark:text-stone-700"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-mono tabular-nums font-semibold text-stone-800 dark:text-stone-200">
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed max-w-3xl">
                      {rev.comment}
                    </p>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
                      <button
                        type="button"
                        onClick={() => voteHelpful(rev.id)}
                        className="inline-flex items-center gap-1.5 text-stone-500 dark:text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-colors"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="font-mono tabular-nums">Membantu ({rev.helpfulVotes})</span>
                      </button>

                      {role === "admin" && (
                        <button
                          type="button"
                          onClick={() => {
                            if (replyTargetId === rev.id) {
                              setReplyTargetId(null);
                            } else {
                              setReplyTargetId(rev.id);
                              setReplyDraft(rev.adminReply?.comment || "");
                            }
                          }}
                          className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 hover:underline font-semibold"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{rev.adminReply ? "Edit Balasan Admin" : "Balas Komentar"}</span>
                        </button>
                      )}
                    </div>

                    {/* Official Admin Reply */}
                    {rev.adminReply && (
                      <div className="mt-3 ml-0 sm:ml-6 p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-amber-900 dark:text-amber-300 font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{rev.adminReply.authorName || "Barista Admin CoffeeVerse"}</span>
                          <span aria-hidden="true" className="text-amber-600/50">·</span>
                          <span className="font-mono font-normal text-stone-500 dark:text-stone-400">
                            {formatSafeDateTime(rev.adminReply.repliedAt)}
                          </span>
                        </div>
                        <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                          {rev.adminReply.comment}
                        </p>
                      </div>
                    )}

                    {/* Inline Admin Reply Composer */}
                    {role === "admin" && replyTargetId === rev.id && (
                      <div className="mt-3 ml-0 sm:ml-6 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Tulis balasan resmi Barista / Admin..."
                          className="flex-1 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleReplySubmit(rev.id)}
                            className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-xs font-semibold"
                          >
                            Kirim Balasan
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyTargetId(null)}
                            className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs text-stone-600 dark:text-stone-300"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
