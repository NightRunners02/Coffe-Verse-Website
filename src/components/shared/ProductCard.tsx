import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Heart, ShoppingBag } from "lucide-react";
import { Product } from "../../types";
import { useApp } from "../../context/AppContext";
import signatureLatteImg from "../../assets/images/signature_latte_cup_1798456579404.jpg";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  onAddToCartCustom?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCartCustom,
}) => {
  const { formatPrice, isInWishlist, toggleWishlist, addToCart, setSelectedProductId } =
    useApp();
  const navigate = useNavigate();
  const [imgFailed, setImgFailed] = useState(false);

  const isLiked = isInWishlist(product.id);
  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleCardClick = () => {
    setSelectedProductId(product.id);
    navigate(`/menu/${product.slug || product.id}`);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      product.grindSizeOptionAvailable ||
      product.categorySlug === "latte" ||
      product.categorySlug === "cappuccino"
    ) {
      if (onAddToCartCustom) {
        onAddToCartCustom(product);
      } else {
        handleCardClick();
      }
    } else {
      addToCart(product, 1);
    }
  };

  const imageSrc = imgFailed || !product.thumbnail ? signatureLatteImg : product.thumbnail;

  return (
    <article
      onClick={handleCardClick}
      className="group bg-white dark:bg-stone-900 rounded-xl border border-stone-200/80 dark:border-stone-800/80 overflow-hidden hover:border-stone-300 dark:hover:border-stone-700 hover:shadow-md transition-all duration-200 flex flex-col h-full cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full bg-stone-100 dark:bg-stone-800 overflow-hidden shrink-0">
        <img
          src={imageSrc}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
        />

        {/* Subtle Corner Label */}
        {(product.isFlashSale || discountPercent > 0 || product.isBestSeller) && (
          <span
            className={`absolute top-2.5 left-2.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
              product.isFlashSale || discountPercent > 0
                ? "bg-stone-950/85 text-amber-300"
                : "bg-white/90 text-stone-900"
            }`}
          >
            {product.isFlashSale || discountPercent > 0
              ? `-${discountPercent}%`
              : "Signature"}
          </span>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isLiked ? "Hapus dari favorit" : "Simpan ke favorit"}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-colors ${
            isLiked
              ? "bg-rose-600 text-white"
              : "bg-white/85 dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 hover:text-rose-600"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-white" : ""}`} />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
            <span className="truncate font-medium">
              {product.origin ? product.origin.split(",")[0] : product.brand}
            </span>
            <span className="flex items-center gap-1 font-mono tabular-nums shrink-0 text-stone-700 dark:text-stone-300">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="font-semibold text-stone-900 dark:text-stone-100 text-sm line-clamp-2 leading-snug group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
            {product.name}
          </h3>

          {product.tasteNotes && product.tasteNotes.length > 0 && (
            <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1">
              {product.tasteNotes.slice(0, 3).join(" · ")}
            </p>
          )}
        </div>

        <div className="pt-2.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 mt-auto">
          <div className="min-w-0 font-mono tabular-nums">
            {product.discountPrice ? (
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] text-stone-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm font-semibold text-amber-700 dark:text-amber-400 truncate">
                  {formatPrice(product.discountPrice)}
                </span>
              </div>
            ) : (
              <span className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate block">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            className="px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Pesan</span>
          </button>
        </div>
      </div>
    </article>
  );
};
