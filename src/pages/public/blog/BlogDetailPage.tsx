import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Link as LinkIcon,
  Play,
  Share2,
  Tag,
} from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { findBlogBySlugOrId } from "../../../services/blog/blogService";
import { NotFoundPage } from "../not-found/NotFoundPage";

const getNormalizedCategory = (cat: string) => {
  if (cat === "Brewing Guide" || cat === "Panduan Seduh") return "Panduan Seduh";
  if (cat === "Coffee Origin" || cat === "Cerita Origin") return "Cerita Origin";
  return cat;
};

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { cmsBlogs = [], setSelectedBlogPostId, addNotification } = useApp();

  const post = findBlogBySlugOrId(cmsBlogs, slug);

  useEffect(() => {
    if (post?.id) {
      setSelectedBlogPostId(post.id);
    }
  }, [post?.id, setSelectedBlogPostId]);

  if (!post || post.status === "Draft" || post.status === "Hidden") {
    return (
      <NotFoundPage
        title="Artikel Tidak Ditemukan"
        description={`Artikel dengan tautan "${slug || ""}" belum dipublikasikan atau telah dihapus.`}
        backTo="/blog"
        backLabel="Kembali ke Daftar Blog"
      />
    );
  }

  const shareUrl = `${window.location.origin}/blog/${post.slug || post.id}`;

  const handleCopyLink = () => {
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        addNotification({
          message: "Link artikel berhasil disalin ke clipboard!",
          type: "success",
        });
      })
      .catch(() => {
        addNotification({
          message: "Gagal menyalin link artikel.",
          type: "error",
        });
      });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: post.title,
          text: post.summary,
          url: shareUrl,
        })
        .catch(() => {
          handleCopyLink();
        });
    } else {
      handleCopyLink();
    }
  };

  const visibleBlogs = cmsBlogs.filter((b) => b.status !== "Draft" && b.status !== "Hidden");
  const relatedBlogs = visibleBlogs
    .filter(
      (b) =>
        b.id !== post.id &&
        (getNormalizedCategory(b.category) === getNormalizedCategory(post.category) ||
          b.tags.some((t) => post.tags.includes(t)))
    )
    .slice(0, 3);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-amber-700 dark:hover:text-amber-400 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Kembali ke Jurnal & Panduan</span>
      </Link>

      {/* Header Meta */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="bg-amber-500/15 text-amber-800 dark:text-amber-400 text-xs font-semibold px-3 py-1 rounded-lg border border-amber-500/20">
            {getNormalizedCategory(post.category)}
          </span>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-mono inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {post.publishedAt}
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-display text-stone-900 dark:text-white leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="flex items-center gap-3">
            <img
              src={
                post.authorAvatar ||
                "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"
              }
              alt={post.author}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-amber-500/20"
            />
            <div>
              <p className="text-xs font-bold text-stone-900 dark:text-white leading-tight">
                {post.author}
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                {post.authorRole || "Spesialis Kopi"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 text-stone-500 font-medium">
              <Clock className="w-4 h-4 text-amber-500" />
              {post.readTimeMinutes} mnt baca
            </span>
            <button
              onClick={handleCopyLink}
              className="p-2 bg-stone-100 dark:bg-stone-900 hover:bg-amber-500 hover:text-stone-950 text-stone-700 dark:text-stone-300 rounded-full transition-colors"
              title="Salin tautan"
              aria-label="Salin tautan artikel"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
            <button
              onClick={handleShare}
              className="p-2 bg-stone-100 dark:bg-stone-900 hover:bg-amber-500 hover:text-stone-950 text-stone-700 dark:text-stone-300 rounded-full transition-colors"
              title="Bagikan artikel"
              aria-label="Bagikan artikel"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      <div className="aspect-[21/9] w-full rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm">
        <img
          src={post.coverImage}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Article Body */}
      <div className="max-w-3xl mx-auto space-y-6">
        <p className="text-base font-semibold text-stone-700 dark:text-stone-200 leading-relaxed border-l-4 border-amber-500 pl-4 py-1">
          {post.summary}
        </p>

        <div className="prose prose-stone dark:prose-invert max-w-none text-sm md:text-base text-stone-800 dark:text-stone-300 leading-relaxed whitespace-pre-line font-sans">
          {post.content}
        </div>

        {post.videoUrl && (
          <div className="pt-4 space-y-3">
            <h2 className="text-xs font-bold tracking-widest text-stone-400 uppercase inline-flex items-center gap-1.5">
              <Play className="w-4 h-4 text-amber-500" /> Video Panduan
            </h2>
            <div className="aspect-video w-full rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800">
              <iframe
                src={
                  post.videoUrl.includes("youtube.com/embed/")
                    ? post.videoUrl
                    : `https://www.youtube.com/embed/${post.videoUrl}`
                }
                title={`Video: ${post.title}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {post.galleryImages && post.galleryImages.length > 0 && (
          <div className="pt-4 space-y-3">
            <h2 className="text-xs font-bold tracking-widest text-stone-400 uppercase">
              Galeri Foto
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {post.galleryImages.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="aspect-square rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800"
                >
                  <img
                    src={imgUrl}
                    alt={`Galeri ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-stone-200 dark:border-stone-800">
            <Tag className="w-4 h-4 text-stone-400 shrink-0" />
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400 px-3 py-1 rounded-lg border border-stone-200/60 dark:border-stone-800"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Related Articles */}
      {relatedBlogs.length > 0 && (
        <section className="pt-10 border-t border-stone-200 dark:border-stone-800 space-y-5">
          <h2 className="text-xl font-bold font-display text-stone-900 dark:text-white">
            Artikel Terkait
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedBlogs.map((rel) => (
              <Link
                key={rel.id}
                to={`/blog/${rel.slug || rel.id}`}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="group bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-video w-full overflow-hidden">
                  <img
                    src={rel.coverImage}
                    alt={rel.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase">
                    {getNormalizedCategory(rel.category)}
                  </span>
                  <h3 className="text-xs font-bold text-stone-900 dark:text-white line-clamp-2 group-hover:text-amber-700 dark:group-hover:text-amber-400">
                    {rel.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
