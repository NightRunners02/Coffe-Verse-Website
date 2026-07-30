import React from "react";

/**
 * Reusable Product Card Skeleton Loader matching the ProductCard design
 */
export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden shadow-sm flex flex-col justify-between animate-pulse">
      {/* Thumbnail Aspect Square */}
      <div className="relative aspect-square w-full bg-zinc-200 dark:bg-zinc-800/80 overflow-hidden">
        {/* Badge Stub */}
        <div className="absolute top-2.5 left-2.5 w-20 h-5 bg-zinc-300 dark:bg-zinc-700/60 rounded-full" />
        {/* Wishlist Button Stub */}
        <div className="absolute top-2.5 right-2.5 w-9 h-9 bg-zinc-300 dark:bg-zinc-700/60 rounded-full" />
      </div>

      {/* Card Body */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Brand & Category Stub */}
          <div className="flex items-center justify-between">
            <div className="w-24 h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
            <div className="w-10 h-3 bg-amber-200 dark:bg-amber-950/50 rounded-md" />
          </div>

          {/* Product Name Stub (2 lines) */}
          <div className="w-3/4 h-4 bg-zinc-300 dark:bg-zinc-700 rounded-md" />
          <div className="w-1/2 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md" />

          {/* Tags & Origin Stub */}
          <div className="flex gap-1.5 pt-1">
            <div className="w-14 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
            <div className="w-16 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          </div>
        </div>

        {/* Footer: Price & Cart Button */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="space-y-1">
            <div className="w-20 h-5 bg-zinc-300 dark:bg-zinc-700 rounded-md" />
            <div className="w-12 h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          </div>

          <div className="w-10 h-10 bg-amber-200 dark:bg-amber-900/40 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

/**
 * Grid of Product Card Skeletons
 */
export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
};

/**
 * Skeleton Loader for Category Pills / Filters
 */
export const CategoryBarSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="flex items-center gap-3 overflow-x-auto pb-2 animate-pulse">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-10 w-28 bg-zinc-200 dark:bg-zinc-800 rounded-2xl shrink-0"
        />
      ))}
    </div>
  );
};

/**
 * Skeleton Loader for Dashboard KPI Metrics (Stats Cards)
 */
export const DashboardWidgetSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-5 rounded-3xl space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="w-12 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950/50" />
          </div>
          <div className="space-y-2">
            <div className="w-24 h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
            <div className="w-32 h-6 bg-zinc-300 dark:bg-zinc-700 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Skeleton Loader for Dashboard Data Tables
 */
export const DashboardTableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm animate-pulse">
      {/* Table Title Stub */}
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div className="space-y-1">
          <div className="w-40 h-5 bg-zinc-300 dark:bg-zinc-700 rounded-md" />
          <div className="w-64 h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        </div>
        <div className="w-24 h-8 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
      </div>

      {/* Rows */}
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-100 dark:border-zinc-800/60"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-zinc-200 dark:bg-zinc-800 shrink-0" />
              <div className="space-y-1.5">
                <div className="w-32 h-4 bg-zinc-300 dark:bg-zinc-700 rounded-md" />
                <div className="w-20 h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-4">
              <div className="w-24 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
              <div className="w-16 h-6 bg-amber-100 dark:bg-amber-950/50 rounded-full" />
            </div>

            <div className="w-20 h-4 bg-zinc-300 dark:bg-zinc-700 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Skeleton Loader for Dashboard Analytical Charts
 */
export const DashboardChartSkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6 shadow-sm animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="w-36 h-5 bg-zinc-300 dark:bg-zinc-700 rounded-md" />
          <div className="w-48 h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        </div>
        <div className="w-20 h-7 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
      </div>

      {/* Chart Bars Placeholder */}
      <div className="h-48 flex items-end justify-between gap-3 pt-6 border-b border-zinc-100 dark:border-zinc-800">
        {[40, 65, 30, 85, 55, 95, 70, 45, 80, 60, 90, 75].map((height, i) => (
          <div
            key={i}
            className="w-full bg-zinc-200 dark:bg-zinc-800/80 rounded-t-lg transition-all"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  );
};
