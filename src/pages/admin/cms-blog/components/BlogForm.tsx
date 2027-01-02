import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import type { BlogPost } from "../../../../types";
import { slugifyTitle } from "../../../../services/blog/blogService";

interface BlogFormProps {
  initialData?: Partial<BlogPost>;
  heading: string;
  submitLabel: string;
  authorDefault: string;
  onSubmit: (data: Omit<BlogPost, "id" | "likes" | "views" | "publishedAt">) => void;
}

export const BlogForm: React.FC<BlogFormProps> = ({
  initialData,
  heading,
  submitLabel,
  authorDefault,
  onSubmit,
}) => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [category, setCategory] = useState(initialData?.category || "Panduan Seduh");
  const [author, setAuthor] = useState(initialData?.author || authorDefault);
  const [authorRole, setAuthorRole] = useState(initialData?.authorRole || "Head Roaster & Q-Grader");
  const [readTimeMinutes, setReadTimeMinutes] = useState(String(initialData?.readTimeMinutes ?? 4));
  const [coverImage, setCoverImage] = useState(
    initialData?.coverImage ||
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80"
  );
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl || "");
  const [summary, setSummary] = useState(initialData?.summary || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [tags, setTags] = useState((initialData?.tags || []).join(", "));
  const [status, setStatus] = useState<NonNullable<BlogPost["status"]>>(
    initialData?.status || "Published"
  );
  const [isPinned, setIsPinned] = useState(Boolean(initialData?.isPinned));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      slug: slug.trim() || slugifyTitle(title),
      category,
      author: author.trim() || authorDefault,
      authorRole: authorRole.trim() || "Tim Coffee Verse",
      authorAvatar:
        initialData?.authorAvatar ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80",
      summary: summary.trim(),
      content: content.trim(),
      coverImage: coverImage.trim(),
      readTimeMinutes: Math.max(1, Number(readTimeMinutes) || 3),
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      isPinned,
      videoUrl: videoUrl.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/cms-blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-amber-700 dark:hover:text-amber-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke CMS Blog</span>
          </Link>
          <h1 className="text-2xl font-display font-bold text-stone-900 dark:text-white">
            {heading}
          </h1>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-sm transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{submitLabel}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              Judul Artikel *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!initialData?.slug) setSlug(slugifyTitle(e.target.value));
              }}
              placeholder="Contoh: Panduan V60 untuk Biji Kopi Natural"
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-xs font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-xs font-semibold text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Panduan Seduh">Panduan Seduh</option>
                <option value="Cerita Origin">Cerita Origin</option>
                <option value="Edukasi Roasting">Edukasi Roasting</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              Ringkasan Singkat *
            </label>
            <textarea
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              Isi Artikel *
            </label>
            <textarea
              required
              rows={10}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">Sampul & Media</h2>
            {coverImage && (
              <div className="aspect-video rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800">
                <img src={coverImage} alt="Preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
            )}
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="URL Gambar Sampul"
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="ID/URL Embed YouTube (opsional)"
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="font-bold uppercase tracking-wider text-stone-500">Pengaturan Publikasi</h2>
            <div className="space-y-1">
              <label className="font-semibold text-stone-700 dark:text-stone-300">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NonNullable<BlogPost["status"]>)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 font-semibold text-stone-900 dark:text-white"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Hidden">Hidden</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-stone-700 dark:text-stone-300">Penulis</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-stone-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-stone-700 dark:text-stone-300">Peran Penulis</label>
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-stone-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-stone-700 dark:text-stone-300">Estimasi Baca (menit)</label>
              <input
                type="number"
                min={1}
                value={readTimeMinutes}
                onChange={(e) => setReadTimeMinutes(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 font-mono text-stone-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-stone-700 dark:text-stone-300">Tags (pisahkan koma)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="V60, Arabica, Pour Over"
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-stone-900 dark:text-white"
              />
            </div>
            <label className="flex items-center justify-between pt-2 cursor-pointer">
              <span className="font-semibold text-stone-700 dark:text-stone-300">Sematkan di Atas</span>
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="accent-amber-500 w-4 h-4"
              />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
};
