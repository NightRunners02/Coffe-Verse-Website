import React, { useMemo, useState } from "react";
import { Star, ThumbsUp, Send, MessageSquare, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatSafeDateTime } from "../../utils/timeFormat";

interface RatingSectionProps {
  productId: string;
  productName: string;
}

const STAR_LABELS: Record<number, string> = {
  1: "Kurang Memuaskan",
  2: "Perlu Ditingkatkan",
  3: "Cukup Baik",
  4: "Sangat Enak",
  5: "Luar Biasa",
};

export const RatingSection: React.FC<RatingSectionProps> = ({ productId, productName }) => {
  const { reviews, addReview, adminReplyReview, voteHelpful, user, role } = useApp();

  const [starFilter, setStarFilter] = useState<number | "all">("all");
  const [sortBy, setSortBy] = useState<"newest" | "helpful" | "highest">("newest");

  // Guest-friendly rating form state (works with or without login)
  const [guestName, setGuestName] = useState<string>(user?.name || "");
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [commentText, setCommentText] = useState<string>("");
  const [submittedNotice, setSubmittedNotice] = useState<boolean>(false);

  // Admin inline reply state
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState<string>("");

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === productId),
    [reviews, productId]
  );

  const stats = useMemo(() => {
    const total = productReviews.length;
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    const average = total > 0 ? sum / total : 5.0;
    const counts = [5, 4, 3, 2, 1].map((star) => {
      const count = productReviews.filter((r) => Math.round(r.rating) === star).length;
      return {
        star,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
    return { total, average, counts };
  }, [productReviews]);

  const displayedReviews = useMemo(() => {
    return productReviews
      .filter((r) => (starFilter === "all" ? true : Math.round(r.rating) === starFilter))
      .sort((a, b) => {
        if (sortBy === "helpful") return (b.helpfulVotes || 0) - (a.helpfulVotes || 0);
        if (sortBy === "highest") return b.rating - a.rating;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [productReviews, starFilter, sortBy]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const authorName = guestName.trim() || user?.name || "Pengunjung CoffeeVerse";
    addReview(productId, selectedRating, commentText.trim(), [], {
      reviewerName: authorName,
      productName,
    });
    setCommentText("");
    if (!user) setGuestName("");
    setSelectedRating(5);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 3500);
  };

  const handleReplySubmit = (reviewId: string) => {
    if (!replyDraft.trim()) return;
    adminReplyReview(reviewId, replyDraft.trim());
    setReplyDraft("");
    setReplyTargetId(null);
  };

  const activeStar = hoverRating ?? selectedRating;

  return (
    <div className="space-y-8">
      {/* Header & Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-stone-200 dark:border-stone-800">
        {/* Left: Rating Summary & Distribution */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <h4 className="text-lg font-display font-semibold text-stone-900 dark:text-stone-100">
              Rating & Ulasan Pelanggan
            </h4>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Semua pengunjung dapat langsung memberi rating & komentar tanpa perlu login.
            </p>
          </div>

          <div className="flex items-end gap-5">
            <div>
              <span className="text-5xl font-semibold font-mono tabular-nums tracking-tight text-stone-900 dark:text-white">
                {stats.total > 0 ? stats.average.toFixed(1) : "5.0"}
              </span>
              <span className="text-sm text-stone-400 font-mono ml-1">/ 5.0</span>
            </div>
            <div className="pb-1 space-y-1">
              <div className="flex items-center gap-1">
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
              <p className="text-xs text-stone-500 dark:text-stone-400 font-mono tabular-nums">
                Berdasarkan {stats.total} ulasan terverifikasi & publik
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {stats.counts.map((row) => (
              <button
                key={row.star}
                type="button"
                onClick={() => setStarFilter(starFilter === row.star ? "all" : row.star)}
                className={`w-full flex items-center gap-3 text-xs py-1 px-2 rounded-lg transition-colors ${
                  starFilter === row.star
                    ? "bg-amber-500/10 text-stone-900 dark:text-white"
                    : "hover:bg-stone-100 dark:hover:bg-stone-800/60 text-stone-600 dark:text-stone-400"
                }`}
              >
                <span className="w-8 text-left font-mono tabular-nums font-medium">
                  {row.star} ★
                </span>
                <div className="flex-1 h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-300"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-14 text-right font-mono tabular-nums text-[11px] text-stone-500">
                  {row.count} ({row.percent}%)
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Direct Public Rating Form (No Login Required) */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h5 className="text-sm font-semibold text-stone-900 dark:text-white">
                Bagikan Penilaian Anda untuk {productName}
              </h5>
              <span className="text-xs text-stone-500 dark:text-stone-400">
                {user ? `Masuk sebagai ${user.name}` : "Mode Tamu · Tanpa Login"}
              </span>
            </div>

            {submittedNotice && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 rounded-xl px-4 py-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Terima kasih! Rating dan komentar Anda langsung ditampilkan secara real-time.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                  Nama Anda
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Contoh: Nadia Putri (opsional)"
                  maxLength={80}
                  className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                  Pilih Bintang Rating
                </label>
                <div className="flex items-center gap-1.5 pt-1">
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
                    {STAR_LABELS[activeStar]}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                Komentar & Pengalaman Rasa
              </label>
              <textarea
                rows={3}
                required
                maxLength={1200}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Ceritakan aroma, keseimbangan rasa, tekstur, atau kesan pelayanan CoffeeVerse..."
                className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600 resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Rating & Komentar</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800/70 rounded-xl text-xs">
          {(["all", 5, 4, 3, 2, 1] as const).map((val) => (
            <button
              key={String(val)}
              type="button"
              onClick={() => setStarFilter(val)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                starFilter === val
                  ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-sm"
                  : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
              }`}
            >
              {val === "all" ? `Semua (${stats.total})` : `${val} ★`}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "newest" | "helpful" | "highest")}
          className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 focus:outline-none focus:border-amber-600"
        >
          <option value="newest">Urutkan: Terbaru</option>
          <option value="helpful">Urutkan: Paling Membantu</option>
          <option value="highest">Urutkan: Rating Tertinggi</option>
        </select>
      </div>

      {/* Reviews List */}
      {displayedReviews.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-stone-200 dark:border-stone-800 rounded-2xl">
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Belum ada ulasan pada filter ini. Jadilah yang pertama memberikan penilaian!
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-200 dark:divide-stone-800">
          {displayedReviews.map((rev) => (
            <article key={rev.id} className="py-6 first:pt-2 last:pb-2 space-y-3">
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
                      <span className="font-mono">{formatSafeDateTime(rev.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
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
                  <span className="text-xs font-mono tabular-nums font-semibold text-stone-700 dark:text-stone-200">
                    {rev.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed max-w-3xl">
                {rev.comment}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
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

              {/* Admin Reply Display */}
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

              {/* Inline Admin Reply Input */}
              {role === "admin" && replyTargetId === rev.id && (
                <div className="mt-3 ml-0 sm:ml-6 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    placeholder="Tulis balasan resmi Barista / Admin..."
                    className="flex-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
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
          ))}
        </div>
      )}
    </div>
  );
};
