import React, { useState } from "react";
import { BookOpen, Clock, User, Heart, Share2, Search, ArrowRight, ArrowLeft, Link as LinkIcon, Calendar, Tag, Play } from "lucide-react";
import { useApp } from "../../context/AppContext";

export const BlogView: React.FC = () => {
  const { 
    cmsBlogs = [], 
    selectedBlogPostId, 
    setSelectedBlogPostId,
    addNotification,
  } = useApp();
  
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = ["all", "Panduan Seduh", "Cerita Origin", "Edukasi Roasting"];

  const getNormalizedCategory = (cat: string) => {
    if (cat === "Brewing Guide" || cat === "Panduan Seduh") return "Panduan Seduh";
    if (cat === "Coffee Origin" || cat === "Cerita Origin") return "Cerita Origin";
    return cat;
  };

  // Regular users see only Published posts
  const visibleBlogs = cmsBlogs.filter(b => b.status !== "Draft");

  const filteredBlogs = visibleBlogs.filter((b) => {
    const normCat = getNormalizedCategory(b.category);
    const normSel = getNormalizedCategory(selectedCategory);
    const matchesCategory = selectedCategory === "all" || normCat === normSel;
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCopyLink = (post: any) => {
    const shareUrl = `${window.location.origin}/?blog=${post.slug}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      addNotification({
        message: "Link artikel berhasil disalin ke clipboard!",
        type: "success"
      });
    }).catch(() => {
      addNotification({
        message: "Gagal menyalin link.",
        type: "error"
      });
    });
  };

  const handleShare = (post: any) => {
    const shareUrl = `${window.location.origin}/?blog=${post.slug}`;
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.summary,
        url: shareUrl,
      }).catch((err) => console.log(err));
    } else {
      handleCopyLink(post);
    }
  };

  // RENDER SELECTED ARTICLE
  if (selectedBlogPostId) {
    const post = cmsBlogs.find(b => b.id === selectedBlogPostId);
    
    if (!post) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h2 className="text-xl font-bold">Artikel tidak ditemukan</h2>
          <button 
            onClick={() => setSelectedBlogPostId(null)}
            className="px-4 py-2 bg-amber-500 text-zinc-950 rounded-2xl font-bold text-xs"
          >
            Kembali ke Blog
          </button>
        </div>
      );
    }

    // Related articles: same category or tags, excluding current
    const relatedBlogs = visibleBlogs
      .filter(b => b.id !== post.id && (getNormalizedCategory(b.category) === getNormalizedCategory(post.category) || b.tags.some(t => post.tags.includes(t))))
      .slice(0, 3);

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
        {/* Back Button */}
        <button
          onClick={() => setSelectedBlogPostId(null)}
          className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Kembali ke Jurnal & Panduan
        </button>

        {/* Hero Meta Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-400 text-xs font-black px-3 py-1 rounded-full border border-amber-200 dark:border-amber-900/50">
              {getNormalizedCategory(post.category)}
            </span>
            <span className="text-xs text-zinc-400 font-mono flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 animate-pulse" />
              {post.publishedAt}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black font-display text-zinc-900 dark:text-white leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            {/* Author Profile */}
            <div className="flex items-center gap-3">
              <img
                src={post.authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                alt={post.author}
                className="w-10 h-10 rounded-full object-cover border border-amber-500/20"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-xs font-black text-zinc-900 dark:text-white leading-tight">{post.author}</p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{post.authorRole || "Spesialis Kopi"}</p>
              </div>
            </div>

            {/* Read estimation & action tools */}
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1 text-zinc-500 font-medium">
                <Clock className="w-4 h-4 text-amber-500" />
                {post.readTimeMinutes} min baca
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleCopyLink(post)}
                  className="p-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-amber-500 dark:hover:bg-amber-500 hover:text-zinc-950 text-zinc-700 dark:text-zinc-300 rounded-full transition-all"
                  title="Salin Link"
                >
                  <LinkIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleShare(post)}
                  className="p-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-amber-500 dark:hover:bg-amber-500 hover:text-zinc-950 text-zinc-700 dark:text-zinc-300 rounded-full transition-all"
                  title="Bagikan Artikel"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Cover Image */}
        <div className="aspect-[21/9] w-full rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-md">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Content Section */}
        <div className="max-w-3xl mx-auto space-y-6">
          <p className="text-base font-bold text-zinc-700 dark:text-zinc-300 leading-relaxed border-l-4 border-amber-500 pl-4 py-1">
            {post.summary}
          </p>

          <div className="prose prose-zinc dark:prose-invert max-w-none text-sm md:text-base text-zinc-800 dark:text-zinc-300 leading-relaxed whitespace-pre-line space-y-4 font-sans">
            {post.content}
          </div>

          {/* Video Optional Section */}
          {post.videoUrl && (
            <div className="pt-6 space-y-3">
              <h3 className="text-sm font-black tracking-widest text-zinc-400 uppercase flex items-center gap-1.5">
                <Play className="w-4 h-4 text-amber-500" /> Video Panduan
              </h3>
              <div className="aspect-video w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-inner">
                <iframe
                  src={post.videoUrl.includes("youtube.com/embed/") ? post.videoUrl : `https://www.youtube.com/embed/${post.videoUrl}`}
                  title={`Video: ${post.title}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {/* Gallery Optional Section */}
          {post.galleryImages && post.galleryImages.length > 0 && (
            <div className="pt-6 space-y-3">
              <h3 className="text-sm font-black tracking-widest text-zinc-400 uppercase">Galeri Foto</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {post.galleryImages.map((imgUrl, idx) => (
                  <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
                    <img
                      src={imgUrl}
                      alt={`Galeri ${idx + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-zinc-100 dark:border-zinc-800/80">
            <Tag className="w-4 h-4 text-zinc-400 shrink-0" />
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 px-3 py-1 rounded-full border border-zinc-200/50 dark:border-zinc-800/80"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Related Articles */}
        {relatedBlogs.length > 0 && (
          <div className="pt-10 border-t border-zinc-200 dark:border-zinc-800 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black font-display text-zinc-900 dark:text-white">
                Artikel Terkait
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBlogs.map((relatedPost) => (
                <article
                  key={relatedPost.id}
                  onClick={() => {
                    setSelectedBlogPostId(relatedPost.id);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="aspect-video w-full overflow-hidden">
                    <img
                      src={relatedPost.coverImage}
                      alt={relatedPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold text-amber-500 uppercase">
                        {getNormalizedCategory(relatedPost.category)}
                      </span>
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-white line-clamp-2 group-hover:text-amber-500 transition-colors">
                        {relatedPost.title}
                      </h3>
                    </div>
                    <span className="text-[10px] text-zinc-400 block pt-2">{relatedPost.publishedAt}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // RENDER BLOG LISTING
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-zinc-900 to-amber-900 border border-amber-800/40 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold tracking-widest text-amber-400 uppercase">
            COFFEEVERSE MAGAZINE & BREW GUIDES
          </span>
          <h1 className="text-3xl font-black font-display mt-1">Jurnal Kopi & Edukasi Roastery</h1>
          <p className="text-xs text-zinc-300 mt-2 max-w-xl">
            Temukan tips teknik menyeduh V60, perbandingan grinder, hingga cerita perjalanan mencari biji kopi terbaik di pegunungan Nusantara.
          </p>
        </div>
        {/* Search Bar */}
        <div className="relative shrink-0 w-full md:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Cari artikel..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900/50 border border-amber-700/30 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? "bg-amber-500 text-zinc-950 shadow-md"
                : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800"
            }`}
          >
            {cat === "all" ? "Semua Artikel" : cat}
          </button>
        ))}
      </div>

      {/* Blog Cards Grid */}
      {filteredBlogs.length === 0 ? (
        <div className="text-center py-16 space-y-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">
          <BookOpen className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mx-auto animate-bounce" />
          <h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Belum ada artikel yang dipublikasikan</h3>
          <p className="text-xs text-zinc-400 max-w-xs mx-auto">Silakan cari kata kunci lain atau kembali lagi nanti untuk membaca artikel terbaru kami.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredBlogs.map((post) => (
            <article
              key={post.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="aspect-video w-full overflow-hidden relative border-b border-zinc-100 dark:border-zinc-800/55">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-3 left-3 bg-amber-500 text-zinc-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md">
                    {getNormalizedCategory(post.category)}
                  </span>
                  {post.isPinned && (
                    <span className="absolute top-3 right-3 bg-zinc-900/90 text-amber-400 text-[9px] font-black px-2 py-0.5 rounded-md border border-amber-500/30">
                      📍 FEATURED
                    </span>
                  )}
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-4 text-xs text-zinc-500 font-medium">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-amber-500" />
                      {post.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      {post.readTimeMinutes} min baca
                    </span>
                  </div>

                  <h2 className="text-base font-black text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                    {post.title}
                  </h2>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                    {post.summary}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80 mt-4">
                <span className="text-[11px] text-zinc-400 font-mono">{post.publishedAt}</span>
                <button
                  onClick={() => setSelectedBlogPostId(post.id)}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 hover:underline"
                >
                  Baca Selengkapnya
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
