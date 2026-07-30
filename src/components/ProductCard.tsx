import React, { useState } from "react";
import { Star, Heart, ShoppingBag, Eye, Sparkles, Flame, Percent } from "lucide-react";
import { Product } from "../types";
import { useApp } from "../context/AppContext";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  onAddToCartCustom?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  onAddToCartCustom,
}) => {
  const { formatPrice, isInWishlist, toggleWishlist, addToCart, setSelectedProductId, setCurrentView } = useApp();
  const [isHovered, setIsHovered] = useState(false);

  const isLiked = isInWishlist(product.id);
  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleCardClick = () => {
    setSelectedProductId(product.id);
    setCurrentView("product-detail");
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.grindSizeOptionAvailable || product.categorySlug === "latte" || product.categorySlug === "cappuccino") {
      if (onAddToCartCustom) {
        onAddToCartCustom(product);
      } else {
        handleCardClick();
      }
    } else {
      addToCart(product, 1);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 flex flex-col h-full justify-between cursor-pointer relative select-none"
    >
      {/* Top Badges & Wishlist */}
      <div className="relative aspect-square w-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
        <img
          src={product.thumbnail}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Badges Container */}
        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col gap-1 items-start z-10 max-w-[70%]">
          {product.isFlashSale && (
            <span className="bg-rose-600 text-white text-[9px] sm:text-[11px] font-extrabold px-1.5 py-0.5 sm:px-2.5 rounded-full flex items-center gap-0.5 sm:gap-1 shadow-md animate-pulse whitespace-nowrap">
              <Flame className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-white shrink-0" />
              <span>Flash Sale -{discountPercent}%</span>
            </span>
          )}
          {!product.isFlashSale && discountPercent > 0 && (
            <span className="bg-amber-600 text-white text-[9px] sm:text-[11px] font-extrabold px-1.5 py-0.5 sm:px-2 rounded-full shadow-sm flex items-center gap-0.5 whitespace-nowrap">
              <Percent className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
              <span>Diskon {discountPercent}%</span>
            </span>
          )}
          {product.isBestSeller && !product.isFlashSale && (
            <span className="bg-amber-500 text-zinc-950 text-[9px] sm:text-[11px] font-black px-1.5 py-0.5 sm:px-2.5 rounded-full shadow-sm whitespace-nowrap">
              Best Seller
            </span>
          )}
          {product.origin && (
            <span className="bg-zinc-950/80 backdrop-blur-md text-amber-300 text-[8px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded-md border border-amber-500/30 truncate max-w-full">
              📍 {product.origin.split(",")[0]}
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-9 sm:h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all z-10 active:scale-90 ${
            isLiked
              ? "bg-rose-500 text-white shadow-md scale-105"
              : "bg-white/85 dark:bg-zinc-900/85 text-zinc-600 dark:text-zinc-300 hover:text-rose-500 hover:bg-white"
          }`}
          title="Simpan ke Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLiked ? "fill-white text-white" : ""}`} />
        </button>

        {/* Quick View Hover overlay (Desktop) */}
        <div
          className={`absolute inset-0 bg-zinc-950/40 backdrop-blur-[2px] hidden sm:flex items-center justify-center transition-opacity duration-300 ${
            isHovered ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onQuickView) onQuickView(product);
              else handleCardClick();
            }}
            className="px-3.5 py-2 bg-white text-zinc-900 font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 hover:bg-amber-400 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Detail Kopi
          </button>
        </div>
      </div>

      {/* Product Content Body */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
        <div className="space-y-1 sm:space-y-1.5">
          {/* Brand & Rating */}
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-zinc-500">
            <span className="font-semibold text-amber-700 dark:text-amber-400 truncate max-w-[80px] sm:max-w-[120px]">
              {product.brand}
            </span>
            <div className="flex items-center gap-0.5 sm:gap-1 bg-amber-50 dark:bg-amber-950/50 px-1 sm:px-1.5 py-0.5 rounded text-amber-800 dark:text-amber-300 font-bold text-[9px] sm:text-[11px] shrink-0">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-zinc-400 font-normal">({product.reviewCount})</span>
            </div>
          </div>

          {/* Title - Fixed 2 lines height for uniform layout */}
          <h3 className="font-bold text-zinc-900 dark:text-white text-xs sm:text-sm line-clamp-2 leading-tight min-h-[2rem] sm:min-h-[2.5rem] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
            {product.name}
          </h3>

          {/* Taste Notes Pills */}
          {product.tasteNotes && product.tasteNotes.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {product.tasteNotes.slice(0, 2).map((note) => (
                <span
                  key={note}
                  className="text-[8px] sm:text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded-full font-medium truncate max-w-[80px]"
                >
                  {note}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Price & Action Button */}
        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-end justify-between gap-1.5 sm:gap-2 mt-auto">
          <div className="min-w-0 flex-1">
            {product.discountPrice ? (
              <div className="flex flex-col">
                <span className="text-[9px] sm:text-xs text-zinc-400 line-through truncate">
                  {formatPrice(product.price)}
                </span>
                <span className="text-xs sm:text-base font-black text-rose-600 dark:text-rose-400 truncate block">
                  {formatPrice(product.discountPrice)}
                </span>
              </div>
            ) : (
              <span className="text-xs sm:text-base font-black text-zinc-900 dark:text-white truncate block">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-[10px] sm:text-xs flex items-center justify-center gap-1 shadow-sm active:scale-90 transition-all shrink-0"
            title="Tambah ke keranjang"
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Pesan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
