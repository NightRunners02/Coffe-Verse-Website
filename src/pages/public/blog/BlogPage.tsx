import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Clock, Search, ArrowRight, Calendar, Pin } from "lucide-react";
import { useApp } from "../../../context/AppContext";

const CATEGORIES = ["all", "Panduan Seduh", "Cerita Origin", "Edukasi Roasting"];

const getNormalizedCategory = (cat: string) => {
  if (cat === "Brewing Guide" || cat === "Panduan Seduh") return "Panduan Seduh";
  if (cat === "Coffee Origin" || cat === "Cerita Origin") return "Cerita Origin";
  return cat;
};

export const BlogPage: React.FC = () => {
  const { cmsBlogs = [], setSelectedBlogPostId } = useApp();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const visibleBlogs = cmsBlogs.filter((b) => b.status !== "Draft" && b.status !== "Hidden");

  const filteredBlogs = visibleBlogs
    .filter((b) => {
      const normCat = getNormalizedCategory(b.category);
      const normSel = getNormalizedCategory(selectedCategory);
      const matchesCategory = selectedCategory === "all" || normCat === normSel;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-3 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
          <BookOpen className="w-4 h-4" />
          <span>Jurnal & Panduan Seduh</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-stone-900 dark:text-white">
          Cerita Kopi, Origin & Edukasi Barista
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Temukan resep manual brew, kisah petani kopi Nusantara, serta catatan roasting dari tim Coffee Verse.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border ${
                  active
                    ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                    : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-amber-500/50"
                }`}
              >
                {cat === "all" ? "Semua Topik" : cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari artikel atau tag..."
            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl pl-10 pr-4 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Grid */}
      {filteredBlogs.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl space-y-2">
          <p className="text-sm font-semibold text-stone-700 dark:text-stone-200">
            Belum ada artikel yang cocok dengan pencarian Anda.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((post) => {
            const targetSlug = post.slug || post.id;
            return (
              <Link
                key={post.id}
                to={`/blog/${targetSlug}`}
                onClick={() => setSelectedBlogPostId(post.id)}
                className="group bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl overflow-hidden hover:shadow-md hover:border-stone-300 dark:hover:border-stone-700 transition-all flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-stone-800 relative">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {post.isPinned && (
                    <span className="absolute top-3 left-3 bg-stone-950/85 text-amber-300 text-[10px] font-semibold px-2.5 py-1 rounded-md inline-flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Unggulan
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        {getNormalizedCategory(post.category)}
                      </span>
                      <span className="flex items-center gap-1 font-mono tabular-nums">
                        <Clock className="w-3 h-3" />
                        {post.readTimeMinutes} mnt
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-stone-900 dark:text-white leading-snug line-clamp-2 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-3 leading-relaxed">
                      {post.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
                    <span className="text-stone-500 dark:text-stone-400 inline-flex items-center gap-1.5 text-[11px]">
                      <Calendar className="w-3 h-3" />
                      {post.publishedAt}
                    </span>
                    <span className="font-semibold text-stone-900 dark:text-white inline-flex items-center gap-1 group-hover:text-amber-700 dark:group-hover:text-amber-400">
                      Baca <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
