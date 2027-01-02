import React from "react";
import { Heart, ShoppingBag, Trash2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useApp } from "../../context/AppContext";
import { ProductCard } from "../../components/shared/ProductCard";

export const WishlistView: React.FC = () => {
  const { wishlistIds = [], products, setCurrentView, addToCart, toggleWishlist } = useApp();

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleAddAllToCart = () => {
    wishlistProducts.forEach((product) => {
      addToCart(product, 1);
    });
  };

  const handleClearAllWishlist = () => {
    wishlistIds.forEach((id) => {
      toggleWishlist(id);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display">
              Wishlist Kopi Favorit
            </h1>
            <span className="bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-black text-xs px-2.5 py-0.5 rounded-full">
              {wishlistProducts.length} Item
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Simpan biji kopi dan menu racikan favorit Anda. Perubahan diperbarui secara real-time!
          </p>
        </div>

        {wishlistProducts.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddAllToCart}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Tambah Semua ke Keranjang</span>
            </button>
            <button
              onClick={handleClearAllWishlist}
              className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-rose-500 dark:hover:text-rose-400 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1 transition-all border border-zinc-200 dark:border-zinc-700"
              title="Kosongkan Wishlist"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kosongkan</span>
            </button>
          </div>
        )}
      </div>

      {/* Grid with Real-Time AnimatePresence */}
      {wishlistProducts.length > 0 ? (
        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
          <AnimatePresence>
            {wishlistProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm"
        >
          <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/40 rounded-full flex items-center justify-center mx-auto text-rose-500 border border-rose-200 dark:border-rose-900/50">
            <Heart className="w-10 h-10 fill-rose-500/20" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Wishlist Anda Masih Kosong</h2>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Klik ikon hati pada produk kopi favorit Anda di Katalog Menu untuk menyimpannya di sini secara otomatis!
          </p>
          <button
            onClick={() => setCurrentView("menu")}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-6 py-3 rounded-2xl text-xs inline-flex items-center gap-2 shadow-md transition-transform active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Jelajahi Menu Kopi</span>
          </button>
        </motion.div>
      )}
    </div>
  );
};
