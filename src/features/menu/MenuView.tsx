import React, { useState, useMemo, useEffect } from "react";
import { Search, Filter, SlidersHorizontal, Star, ShoppingBag, X, Sparkles, Check, RefreshCw } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ProductCard } from "../../components/shared/ProductCard";
import { ProductGridSkeleton } from "../../components/common/SkeletonLoaders";
import { Product, ProductCustomization } from "../../types";

export const MenuView: React.FC = () => {
  const {
    products,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategorySlug,
    setSelectedCategorySlug,
    addToCart,
    formatPrice,
  } = useApp();

  const [sortOption, setSortOption] = useState<"popular" | "price-low" | "price-high" | "rating">("popular");
  const [selectedRoast, setSelectedRoast] = useState<string>("all");
  const [minRating, setMinRating] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Trigger simulated loading state when filters change
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 280);
    return () => clearTimeout(timer);
  }, [selectedCategorySlug, selectedRoast, minRating, sortOption]);

  // Customization Modal State for drinks/beans quick order
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [customization, setCustomization] = useState<ProductCustomization>({
    sugarLevel: "50% (Normal)",
    iceLevel: "Normal Ice",
    milkType: "Whole Milk",
    grindSize: "Whole Bean",
  });
  const [quantity, setQuantity] = useState(1);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category check
      if (selectedCategorySlug !== "all" && p.categorySlug !== selectedCategorySlug) {
        return false;
      }
      // Search query
      if (
        searchQuery.trim() &&
        !p.name?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.description?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.tasteNotes?.some((tn) => tn?.toLowerCase().includes(searchQuery.toLowerCase()))
      ) {
        return false;
      }
      // Roast Level
      if (selectedRoast !== "all" && p.roastingLevel !== selectedRoast) {
        return false;
      }
      // Rating
      if (minRating > 0 && p.rating < minRating) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortOption === "price-low") return (a.discountPrice || a.price) - (b.discountPrice || b.price);
      if (sortOption === "price-high") return (b.discountPrice || b.price) - (a.discountPrice || a.price);
      if (sortOption === "rating") return b.rating - a.rating;
      return b.totalSold - a.totalSold; // popular
    });
  }, [products, selectedCategorySlug, searchQuery, selectedRoast, minRating, sortOption]);

  const handleOpenCustomization = (product: Product) => {
    setCustomizingProduct(product);
    setQuantity(1);
    setCustomization({
      sugarLevel: "50% (Normal)",
      iceLevel: "Normal Ice",
      milkType: "Whole Milk",
      grindSize: "Whole Bean",
    });
  };

  const handleConfirmAddToCart = () => {
    if (!customizingProduct) return;
    addToCart(customizingProduct, quantity, customization);
    setCustomizingProduct(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-zinc-900 to-amber-900 border border-amber-800/40 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold tracking-widest text-amber-400 uppercase">
            COFFEEVERSE MENU CATALOG
          </span>
          <h1 className="text-3xl font-black font-display mt-1">Eksplorasi Racikan & Biji Kopi</h1>
          <p className="text-xs text-zinc-300 mt-2 max-w-xl">
            Pilih dari puluhan menu espresso spesialti, latte dengan susu kustom, cold brew nitro, hingga biji kopi sangrai fresh dari berbagai pegunungan Indonesia.
          </p>
        </div>

        {/* Live Search Input */}
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-amber-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari menu, rasa, origin..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950/80 border border-zinc-700 rounded-2xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-amber-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategorySlug("all")}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedCategorySlug === "all"
              ? "bg-amber-500 text-zinc-950 shadow-md"
              : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500"
          }`}
        >
          Semua Menu ({products.length})
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategorySlug(cat.slug)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategorySlug === cat.slug
                ? "bg-amber-500 text-zinc-950 shadow-md"
                : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500"
            }`}
          >
            {cat.name} ({cat.itemCount})
          </button>
        ))}
      </div>

      {/* Filter Bar & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-500" />
            <span className="font-bold text-zinc-800 dark:text-zinc-200">Filter Roasting:</span>
            <select
              value={selectedRoast}
              onChange={(e) => setSelectedRoast(e.target.value)}
              className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-2.5 py-1 text-zinc-800 dark:text-zinc-200 font-medium focus:outline-none"
            >
              <option value="all">Semua Level</option>
              <option value="Light">Light Roast</option>
              <option value="Medium">Medium Roast</option>
              <option value="Medium Dark">Medium Dark Roast</option>
              <option value="Dark">Dark Roast</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="font-bold text-zinc-800 dark:text-zinc-200">Min Rating:</span>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-2.5 py-1 text-zinc-800 dark:text-zinc-200 font-medium focus:outline-none"
            >
              <option value={0}>Semua Rating</option>
              <option value={4.5}>4.5+ Bintang</option>
              <option value={4.8}>4.8+ Bintang</option>
            </select>
          </div>
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <span className="font-bold text-zinc-500">Urutkan:</span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as any)}
            className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-1 text-zinc-800 dark:text-zinc-200 font-bold focus:outline-none"
          >
            <option value="popular">Terpopuler & Terlaris</option>
            <option value="price-low">Harga: Rendah ke Tinggi</option>
            <option value="price-high">Harga: Tinggi ke Rendah</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </div>
      </div>

      {/* Product Grid / Skeleton Loading */}
      {isLoading ? (
        <ProductGridSkeleton count={8} />
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} onAddToCartCustom={handleOpenCustomization} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto text-2xl font-black">
            ☕
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Tidak Ada Kopi Ditemukan</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Coba ubah kata kunci pencarian atau reset filter untuk melihat menu lainnya.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategorySlug("all");
              setSelectedRoast("all");
              setMinRating(0);
            }}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* Quick Customization Modal */}
      {customizingProduct && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={customizingProduct.thumbnail}
                  alt={customizingProduct.name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div>
                  <h3 className="font-bold text-zinc-900 dark:text-white text-sm">
                    {customizingProduct.name}
                  </h3>
                  <p className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                    {formatPrice(customizingProduct.discountPrice || customizingProduct.price)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCustomizingProduct(null)}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customization Options */}
            <div className="space-y-4 text-xs">
              {/* Sugar Level */}
              {customizingProduct.categorySlug !== "beans" && (
                <div className="space-y-2">
                  <label className="font-bold text-zinc-800 dark:text-zinc-200">Level Gula (Sugar)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {["0% (No Sugar)", "25% (Less)", "50% (Normal)", "100% (Extra)"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setCustomization({ ...customization, sugarLevel: opt as any })}
                        className={`p-2 rounded-xl border text-left font-medium transition-all ${
                          customization.sugarLevel === opt
                            ? "bg-amber-500 text-zinc-950 border-amber-500 font-bold"
                            : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Milk Type */}
              {customizingProduct.categorySlug === "latte" && (
                <div className="space-y-2">
                  <label className="font-bold text-zinc-800 dark:text-zinc-200">Pilihan Susu</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      "Whole Milk",
                      "Oat Milk (+Rp 8.000)",
                      "Almond Milk (+Rp 10.000)",
                      "Soy Milk (+Rp 8.000)",
                    ].map((m) => (
                      <button
                        key={m}
                        onClick={() => setCustomization({ ...customization, milkType: m as any })}
                        className={`p-2 rounded-xl border text-left font-medium transition-all ${
                          customization.milkType === m
                            ? "bg-amber-500 text-zinc-950 border-amber-500 font-bold"
                            : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Grind size for beans */}
              {customizingProduct.grindSizeOptionAvailable && (
                <div className="space-y-2">
                  <label className="font-bold text-zinc-800 dark:text-zinc-200">Gilingan Biji Kopi (Grind Size)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      "Whole Bean",
                      "Coarse (French Press)",
                      "Medium (Drip/V60)",
                      "Fine (Espresso)",
                    ].map((g) => (
                      <button
                        key={g}
                        onClick={() => setCustomization({ ...customization, grindSize: g as any })}
                        className={`p-2 rounded-xl border text-left font-medium transition-all ${
                          customization.grindSize === g
                            ? "bg-amber-500 text-zinc-950 border-amber-500 font-bold"
                            : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center justify-between pt-2">
                <span className="font-bold text-zinc-800 dark:text-zinc-200">Jumlah Pesanan:</span>
                <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-800">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 text-base font-bold text-zinc-600 dark:text-zinc-300"
                  >
                    -
                  </button>
                  <span className="px-3 font-bold text-zinc-900 dark:text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1 text-base font-bold text-zinc-600 dark:text-zinc-300"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={handleConfirmAddToCart}
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Masukkan Keranjang</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
