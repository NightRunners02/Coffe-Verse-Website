import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  Search,
  MapPin,
  Clock,
  ChevronDown,
  Phone,
  Sparkles,
  Star,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ProductCard } from "../../components/shared/ProductCard";
import heroRoasteryImg from "../../assets/images/hero_roastery_bar_1798456579473.jpg";
import pouroverImg from "../../assets/images/pourover_v60_craft_1798456579615.jpg";
import roastBeansImg from "../../assets/images/roast_beans_reserve_1798456582212.jpg";
import flagshipCafeImg from "../../assets/images/flagship_cafe_space_1798456583488.jpg";

export const HomeView: React.FC = () => {
  const {
    products,
    categories,
    setCurrentView,
    setSelectedCategorySlug,
    setSelectedBlogPostId,
    setSearchQuery,
    cmsFaqs,
    cmsStores,
    cmsStories,
    cmsBlogs,
    reviews,
  } = useApp();

  const [heroSearch, setHeroSearch] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<string>("Semua");

  const publishedFaqs = cmsFaqs.filter((f) => f.status === "Published");
  const filteredFaqs =
    faqCategoryFilter === "Semua"
      ? publishedFaqs
      : publishedFaqs.filter((item) => item.category === faqCategoryFilter);

  const sortedFaqs = [...filteredFaqs].sort((a, b) => a.order - b.order);

  useEffect(() => {
    if (!openFaqId && sortedFaqs.length > 0) {
      setOpenFaqId(sortedFaqs[0].id);
    }
  }, [sortedFaqs, openFaqId]);

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const bestSellerProducts = products.filter((p) => p.isBestSeller);
  const flashSaleProducts = products.filter((p) => p.isFlashSale);
  const coffeeBeansProducts = products.filter(
    (p) => p.categorySlug === "beans" || p.categorySlug === "drip-bag"
  );
  const publishedStories = cmsStories
    .filter((s) => s.status === "Published")
    .sort((a, b) => a.year - b.year);
  const publishedStores = cmsStores.filter((s) => s.status === "Published").slice(0, 3);
  const featuredGuides = cmsBlogs.filter((b) => (b.status || "Published") === "Published").slice(0, 3);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(heroSearch.trim());
    setCurrentView("menu");
  };

  return (
    <div className="space-y-20 sm:space-y-24 pb-24">
      {/* 1. FULL-BLEED EDITORIAL HERO */}
      <section className="relative bg-stone-950 overflow-hidden">
        <img
          src={heroRoasteryImg}
          alt="Barista menyeduh kopi spesialti di CoffeeVerse Roastery"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/95 via-stone-950/75 to-stone-950/25" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-400">
              Indonesian Specialty Roastery
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight">
              Kopi segar dari dataran tinggi Nusantara ke cangkir Anda.
            </h1>

            <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-xl">
              Kurasi 100% Arabika single origin yang disangrai dalam batch kecil setiap minggu,
              dilengkapi panduan seduh dan asisten AI Barista untuk menyesuaikan selera Anda.
            </p>

            <form onSubmit={handleSearchSubmit} className="max-w-lg pt-2">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-stone-400 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari menu, biji Gayo, Toraja, atau alat seduh..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="w-full bg-stone-900/85 border border-stone-700/80 rounded-lg pl-11 pr-28 py-3.5 text-sm text-white placeholder-stone-400 focus:outline-none focus:border-amber-500 backdrop-blur-sm"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-4 py-2 rounded-md text-xs transition-colors"
                >
                  Cari
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => setCurrentView("menu")}
                className="bg-white hover:bg-stone-100 text-stone-950 font-semibold px-6 py-3 rounded-lg text-sm inline-flex items-center gap-2 transition-colors"
              >
                Jelajahi Menu
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentView("ai-barista")}
                className="text-stone-200 hover:text-amber-300 font-medium px-3 py-3 text-sm inline-flex items-center gap-2 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Tanya AI Barista
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              Koleksi
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
              Kategori Pilihan
            </h2>
          </div>
          <button
            onClick={() => setCurrentView("menu")}
            className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-amber-400 inline-flex items-center gap-1 whitespace-nowrap"
          >
            Semua Menu
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategorySlug(cat.slug);
                setCurrentView("menu");
              }}
              className="group bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-xl p-3 text-left hover:border-amber-600/60 transition-colors flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-800 shrink-0">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                  {cat.name}
                </p>
                <p className="text-[11px] font-mono tabular-nums text-stone-500">
                  {cat.itemCount} item
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. SIGNATURE & BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              Paling Diminati
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
              Menu Signature
            </h2>
          </div>
          <button
            onClick={() => setCurrentView("menu")}
            className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-amber-400 inline-flex items-center gap-1 whitespace-nowrap"
          >
            Lihat Katalog
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(bestSellerProducts.length > 0 ? bestSellerProducts : products)
            .slice(0, 4)
            .map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
        </div>
      </section>

      {/* 4. SINGLE ORIGIN ROAST RESERVE BANNER + BEANS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-900 text-white">
          <div className="lg:col-span-6 relative min-h-[280px]">
            <img
              src={roastBeansImg}
              alt="Biji kopi single origin sangrai segar CoffeeVerse"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
              Single Origin Reserve
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
              Disangrai segar setiap minggu dengan catatan tanggal sangrai transparan.
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              Pilih profil gilingan Whole Bean, V60, French Press, atau Espresso sesuai peralatan
              seduh di rumah Anda.
            </p>
            <div>
              <button
                onClick={() => {
                  setSelectedCategorySlug("beans");
                  setCurrentView("menu");
                }}
                className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-6 py-3 rounded-lg text-sm inline-flex items-center gap-2 transition-colors"
              >
                Pesan Biji Kopi
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {(coffeeBeansProducts.length > 0 || flashSaleProducts.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(coffeeBeansProducts.length > 0 ? coffeeBeansProducts : flashSaleProducts)
              .slice(0, 3)
              .map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
          </div>
        )}
      </section>

      {/* 5. AI BARISTA EDITORIAL SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-10">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              AI Barista Alex
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-white leading-tight">
              Temukan profil rasa dan resep seduh yang tepat dalam hitungan detik.
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Ceritakan apakah Anda menyukai karakter cokelat lembut, fruity cerah, atau kopi susu
              rendah keasaman. AI Barista Alex memadukan katalog live CoffeeVerse dengan panduan
              rasio, suhu air, dan ukuran gilingan praktis.
            </p>
            <button
              onClick={() => setCurrentView("ai-barista")}
              className="bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 font-semibold px-6 py-3 rounded-lg text-sm inline-flex items-center gap-2 transition-colors"
            >
              Mulai Konsultasi
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800">
            <img
              src={pouroverImg}
              alt="Proses pour over V60 CoffeeVerse"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 6. OUR STORY TIMELINE */}
      {publishedStories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                Perjalanan Kami
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
                Dari Micro-Roastery ke Komunitas
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {publishedStories.slice(0, 4).map((story) => (
              <article key={story.id} className="space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-800">
                  <img
                    src={story.photo || flagshipCafeImg}
                    alt={story.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                  {story.year}
                </p>
                <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-white leading-snug">
                  {story.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-3">
                  {story.content}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 7. STORE LOCATIONS */}
      {publishedStores.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                Outlet & Roastery
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
                Kunjungi Gerai Kami
              </h2>
            </div>
            <button
              onClick={() => setCurrentView("locations")}
              className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-amber-400 inline-flex items-center gap-1 whitespace-nowrap"
            >
              Semua Lokasi
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {publishedStores.map((store) => (
              <article
                key={store.id}
                className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <img
                    src={store.photo || flagshipCafeImg}
                    alt={store.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-stone-900 dark:text-white text-base">
                      {store.name}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                      <span>{store.address}</span>
                    </p>
                  </div>
                  <div className="pt-3 border-t border-stone-100 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 space-y-1">
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-stone-400" />
                      {store.hours}
                    </p>
                    <p className="flex items-center gap-1.5 font-mono">
                      <Phone className="w-3.5 h-3.5 text-stone-400" />
                      {store.phone}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 8. BLOG & BREWING GUIDES */}
      {featuredGuides.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                Jurnal & Panduan
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
                Baca Panduan Seduh
              </h2>
            </div>
            <button
              onClick={() => setCurrentView("blog")}
              className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-amber-400 inline-flex items-center gap-1 whitespace-nowrap"
            >
              Semua Artikel
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredGuides.map((post) => (
              <article
                key={post.id}
                onClick={() => {
                  setSelectedBlogPostId(post.id);
                  setCurrentView("blog");
                }}
                className="group cursor-pointer space-y-3"
              >
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-800">
                  <img
                    src={post.coverImage || pouroverImg}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                  {post.category} · {post.readTimeMinutes} menit baca
                </p>
                <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors leading-snug line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                  {post.summary}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 8B. COMMUNITY RATINGS & REVIEWS PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              Suara Pelanggan
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white mt-1">
              Rating & Ulasan Komunitas
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-sm">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span className="font-mono tabular-nums font-semibold text-stone-900 dark:text-white">
                {(reviews.length > 0
                  ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
                  : 5.0
                ).toFixed(1)}
              </span>
              <span className="text-xs text-stone-500 font-mono tabular-nums">
                ({reviews.length} ulasan)
              </span>
            </div>
            <button
              onClick={() => setCurrentView("ratings")}
              className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>Beri Rating Tanpa Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((rev) => (
            <article
              key={rev.id}
              onClick={() => setCurrentView("ratings")}
              className="cursor-pointer bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-amber-600/60 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i <= rev.rating
                            ? "fill-amber-500 text-amber-500"
                            : "text-stone-300 dark:text-stone-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-stone-700 dark:text-stone-300">
                    {rev.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed line-clamp-3">
                  "{rev.comment}"
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-stone-100 dark:border-stone-800">
                <div className="flex items-center gap-2.5">
                  <img
                    src={rev.userAvatar}
                    alt={rev.userName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover bg-stone-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-900 dark:text-white truncate">
                      {rev.userName}
                    </p>
                    <p className="text-[11px] text-stone-500 truncate">
                      {rev.productName || "CoffeeVerse"}
                    </p>
                  </div>
                </div>
                {rev.adminReply && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Dibalas Admin: {rev.adminReply.comment}</span>
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 9. FAQ ACCORDION */}
      {sortedFaqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              Pertanyaan Umum
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white">
              Seputar Pesanan & Seduhan
            </h2>
            <div className="flex flex-wrap justify-center gap-2 pt-3">
              {["Semua", "Pengiriman", "Tips Menyeduh", "Keuntungan Member"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFaqCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    faqCategoryFilter === cat
                      ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                      : "bg-transparent text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 hover:border-stone-500"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-stone-800 border-t border-b border-stone-200 dark:border-stone-800">
            {sortedFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left focus:outline-none"
                  >
                    <div>
                      <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 block mb-1">
                        {faq.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-stone-900 dark:text-white">
                        {faq.question}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-amber-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-3xl">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
