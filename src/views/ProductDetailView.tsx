import React, { useState } from "react";
import {
  Star,
  Heart,
  ShoppingBag,
  Share2,
  QrCode,
  ArrowLeft,
  CheckCircle,
  Flame,
  Award,
  MessageSquare,
  ThumbsUp,
  Plus,
  Send,
  X,
  Sparkles,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { ProductCard } from "../components/ProductCard";
import { ProductCustomization } from "../types";

export const ProductDetailView: React.FC = () => {
  const {
    products,
    selectedProductId,
    setCurrentView,
    addToCart,
    isInWishlist,
    toggleWishlist,
    reviews,
    addReview,
    voteHelpful,
    formatPrice,
  } = useApp();

  const product = products.find((p) => p.id === selectedProductId) || products[0];
  const [selectedImage, setSelectedImage] = useState(product?.thumbnail || "");
  const [activeTab, setActiveTab] = useState<"desc" | "ingredients" | "reviews">("desc");

  // Customization state
  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState<ProductCustomization>({
    sugarLevel: "50% (Normal)",
    iceLevel: "Normal Ice",
    milkType: "Whole Milk",
    grindSize: "Whole Bean",
  });

  // Review Form state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");

  // Share / QR Code Modal State
  const [showQrModal, setShowQrModal] = useState(false);

  if (!product) return null;

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const relatedProducts = products.filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity, customization);
    setCurrentView("cart");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      addReview(product.id, newRating, newComment);
      setNewComment("");
      setShowReviewModal(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Back Button */}
      <button
        onClick={() => setCurrentView("menu")}
        className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Katalog Menu
      </button>

      {/* Product Detail Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-10 shadow-sm">
        {/* Left Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square w-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 relative">
            <img
              src={selectedImage || product.thumbnail}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
            {product.isFlashSale && (
              <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                <Flame className="w-3.5 h-3.5" /> Flash Sale
              </span>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {product.gallery && product.gallery.length > 0 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {[product.thumbnail, ...product.gallery].map((imgUrl, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === imgUrl ? "border-amber-500 scale-105" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={imgUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info & Customization Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                {product.brand}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-2 rounded-full border transition-all ${
                    isInWishlist(product.id)
                      ? "bg-rose-500 text-white border-rose-500"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? "fill-white" : ""}`} />
                </button>
                <button
                  onClick={() => setShowQrModal(true)}
                  className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:text-amber-500"
                  title="QR Code & Bagikan"
                >
                  <QrCode className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display mt-1">
              {product.name}
            </h1>

            {/* Rating & Origin */}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs">
              <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2.5 py-1 rounded-lg border border-amber-200/50 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-zinc-400 font-normal">({product.reviewCount} Ulasan)</span>
              </div>
              {product.origin && (
                <span className="text-zinc-500 dark:text-zinc-400 font-semibold">
                  📍 Origin: <strong className="text-zinc-800 dark:text-zinc-200">{product.origin}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Pricing */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
            <div>
              {product.discountPrice ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
                    {formatPrice(product.discountPrice)}
                  </span>
                  <span className="text-xs text-zinc-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                </div>
              ) : (
                <span className="text-2xl font-black text-zinc-900 dark:text-white">
                  {formatPrice(product.price)}
                </span>
              )}
              <p className="text-[11px] text-zinc-500 mt-0.5">Sudah termasuk pajak & jaminan garansi mutu</p>
            </div>

            {product.stock > 0 ? (
              <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold px-3 py-1 rounded-full">
                Stok Tersedia ({product.stock})
              </span>
            ) : (
              <span className="bg-rose-100 text-rose-800 text-xs font-bold px-3 py-1 rounded-full">
                Stok Habis
              </span>
            )}
          </div>

          {/* Taste Notes Pills */}
          {product.tasteNotes && product.tasteNotes.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Tasting Notes Characteristic:</span>
              <div className="flex flex-wrap gap-2">
                {product.tasteNotes.map((note) => (
                  <span
                    key={note}
                    className="text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full"
                  >
                    🌸 {note}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Customizations Controls */}
          <div className="space-y-4 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            {/* Sugar Level */}
            {product.categorySlug !== "beans" && (
              <div className="space-y-2">
                <span className="font-bold text-zinc-800 dark:text-zinc-200">Kadar Gula (Sugar Level):</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {["0% (No Sugar)", "25% (Less)", "50% (Normal)", "100% (Extra)"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setCustomization({ ...customization, sugarLevel: opt as any })}
                      className={`p-2 rounded-xl border text-center font-bold transition-all ${
                        customization.sugarLevel === opt
                          ? "bg-amber-500 text-zinc-950 border-amber-500 shadow-sm"
                          : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Grind Size for beans */}
            {product.grindSizeOptionAvailable && (
              <div className="space-y-2">
                <span className="font-bold text-zinc-800 dark:text-zinc-200">Gilingan Biji Kopi (Grind Size):</span>
                <div className="grid grid-cols-2 gap-2">
                  {["Whole Bean", "Coarse (French Press)", "Medium (Drip/V60)", "Fine (Espresso)"].map((g) => (
                    <button
                      key={g}
                      onClick={() => setCustomization({ ...customization, grindSize: g as any })}
                      className={`p-2 rounded-xl border text-left font-bold transition-all ${
                        customization.grindSize === g
                          ? "bg-amber-500 text-zinc-950 border-amber-500 shadow-sm"
                          : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Add To Cart Button */}
            <div className="pt-4 flex items-center gap-4">
              <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-2xl bg-zinc-50 dark:bg-zinc-800 p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 font-bold text-zinc-600 dark:text-zinc-300 text-lg flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl"
                >
                  -
                </button>
                <span className="px-4 font-black text-sm text-zinc-900 dark:text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 font-bold text-zinc-600 dark:text-zinc-300 text-lg flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black py-3.5 rounded-2xl text-sm transition-all shadow-lg flex items-center justify-center gap-2 active:scale-98"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Beli Sekarang ({formatPrice((product.discountPrice || product.price) * quantity)})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description / Ingredients / Reviews */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-8">
          <button
            onClick={() => setActiveTab("desc")}
            className={`pb-3 text-sm font-bold transition-all relative ${
              activeTab === "desc"
                ? "text-amber-600 dark:text-amber-400 border-b-2 border-amber-500"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            Deskripsi Kopi
          </button>
          <button
            onClick={() => setActiveTab("ingredients")}
            className={`pb-3 text-sm font-bold transition-all relative ${
              activeTab === "ingredients"
                ? "text-amber-600 dark:text-amber-400 border-b-2 border-amber-500"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            Komposisi & Roasting
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`pb-3 text-sm font-bold transition-all relative ${
              activeTab === "reviews"
                ? "text-amber-600 dark:text-amber-400 border-b-2 border-amber-500"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            Ulasan Pembeli ({productReviews.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "desc" && (
          <div className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed space-y-3">
            <p>{product.description}</p>
            {product.roastingLevel && (
              <p>
                <strong>Tingkat Sangrai (Roasting Level):</strong> {product.roastingLevel} Roast
              </p>
            )}
            {product.processingMethod && (
              <p>
                <strong>Metode Pengolahan:</strong> {product.processingMethod} Process
              </p>
            )}
          </div>
        )}

        {activeTab === "ingredients" && (
          <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300">
            <h4 className="font-bold text-zinc-900 dark:text-white">Bahan & Komposisi Racikan:</h4>
            {product.ingredients ? (
              <ul className="list-disc pl-5 space-y-1">
                {product.ingredients.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>100% Single Origin Arabica Coffee Beans</p>
            )}
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-bold text-zinc-900 dark:text-white">Ulasan Komunitas CoffeeVerse</h4>
                <p className="text-xs text-zinc-500">Berikan testimoni untuk pengalaman kopi Anda</p>
              </div>
              <button
                onClick={() => setShowReviewModal(true)}
                className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Tulis Ulasan
              </button>
            </div>

            {/* Review List */}
            <div className="space-y-4">
              {productReviews.length > 0 ? (
                productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img src={rev.userAvatar} alt={rev.userName} className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p className="font-bold text-xs text-zinc-900 dark:text-white">{rev.userName}</p>
                          <div className="flex items-center gap-0.5 text-amber-400 text-xs">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-zinc-300"}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => voteHelpful(rev.id)}
                        className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-amber-500 bg-white dark:bg-zinc-900 px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>Membantu ({rev.helpfulVotes})</span>
                      </button>
                    </div>

                    <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">{rev.comment}</p>

                    {/* Admin Reply */}
                    {rev.adminReply && (
                      <div className="mt-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs space-y-1">
                        <p className="font-bold text-amber-800 dark:text-amber-300">Respon Barista Admin CoffeeVerse:</p>
                        <p className="text-zinc-700 dark:text-zinc-300">{rev.adminReply.comment}</p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-zinc-500 italic">Belum ada ulasan untuk produk ini. Jadilah yang pertama memberikan review!</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Rekomendasi Kopi Serupa (Related Products / Similar Products) */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white font-display">
              Rekomendasi Kopi Serupa (Related Products)
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Pilihan kopi menarik lainnya dari kategori yang sama yang mungkin Anda sukai.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
            {relatedProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Review Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-base">Berikan Rating & Ulasan</h3>
              <button onClick={() => setShowReviewModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Pilih Bintang Rating:</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setNewRating(star)}
                      className={`p-2 rounded-xl border ${newRating >= star ? "border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-500" : "border-zinc-200 text-zinc-400"}`}
                    >
                      <Star className={`w-5 h-5 ${newRating >= star ? "fill-amber-400" : ""}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Pengalaman Kopi Anda:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Ceritakan aroma, rasa notes, hingga kecepatan pengiriman..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Ulasan</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QR Code / Share Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-sm w-full border border-zinc-200 dark:border-zinc-800 p-6 text-center space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm">Bagikan Menu Kopi</h3>
              <button onClick={() => setShowQrModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-zinc-200 inline-block shadow-inner">
              {/* Fake QR code visualization */}
              <div className="w-48 h-48 bg-zinc-900 p-2 rounded-xl flex items-center justify-center text-white text-xs font-mono font-bold border-4 border-amber-500">
                <div className="text-center space-y-2">
                  <QrCode className="w-16 h-16 mx-auto text-amber-400" />
                  <p className="text-[10px] text-amber-200">COFFEEVERSE QR ORDER</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-zinc-500">Pindai QR ini di meja cafe CoffeeVerse atau bagikan tautan produk.</p>
          </div>
        </div>
      )}
    </div>
  );
};
