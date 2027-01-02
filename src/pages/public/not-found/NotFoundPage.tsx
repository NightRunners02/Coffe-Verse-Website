import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Coffee, Compass } from "lucide-react";

interface NotFoundPageProps {
  title?: string;
  description?: string;
  backTo?: string;
  backLabel?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  title = "Halaman Tidak Ditemukan",
  description = "Maaf, tautan atau konten yang Anda cari tidak tersedia atau telah dipindahkan.",
  backTo = "/",
  backLabel = "Kembali ke Beranda",
}) => {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
        <Coffee className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400 font-semibold">
          Error 404
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-stone-900 dark:text-white">
          {title}
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{backLabel}</span>
        </Link>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-amber-500/50 text-stone-700 dark:text-stone-200 text-xs font-semibold transition-colors"
        >
          <Compass className="w-4 h-4" />
          <span>Jelajahi Menu</span>
        </Link>
      </div>
    </div>
  );
};
