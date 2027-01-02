import React from "react";
import { ArrowRight, Star } from "lucide-react";
import { Product } from "../../types";

interface RecommendedProductStripProps {
  products: Product[];
  formatPrice: (amountInIDR: number) => string;
  onViewDetail: (productId: string) => void;
}

export const RecommendedProductStrip: React.FC<RecommendedProductStripProps> = ({
  products,
  formatPrice,
  onViewDetail,
}) => {
  if (products.length === 0) return null;

  return (
    <div className="space-y-2 pt-1">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">
        Menu yang Direkomendasikan
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {products.slice(0, 4).map((product) => {
          const activePrice = product.discountPrice || product.price;
          return (
            <div
              key={product.id}
              className="group flex gap-3 p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-amber-600/60 transition-colors"
            >
              <img
                src={product.thumbnail}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-lg object-cover bg-stone-100 dark:bg-stone-800 shrink-0"
              />
              <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                <div>
                  <h4 className="text-xs font-semibold text-stone-900 dark:text-white truncate">
                    {product.name}
                  </h4>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                    {product.tasteNotes && product.tasteNotes.length > 0
                      ? product.tasteNotes.slice(0, 3).join(" · ")
                      : product.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-1.5 min-w-0">
                    <span className="text-xs font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                      {formatPrice(activePrice)}
                    </span>
                    {product.discountPrice && product.discountPrice < product.price && (
                      <span className="text-[10px] font-mono tabular-nums text-stone-400 line-through">
                        {formatPrice(product.price)}
                      </span>
                    )}
                    <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-mono tabular-nums text-stone-500">
                      <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onViewDetail(product.id)}
                    className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-stone-900 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
                  >
                    <span>Detail</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
