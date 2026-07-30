import React, { useState, useEffect } from "react";
import {
  Coffee,
  Sparkles,
  ArrowRight,
  Flame,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  Award,
  Truck,
  Heart,
  Search,
  CheckCircle,
  Play,
  Instagram,
  ShoppingBag,
  ChevronDown,
  HelpCircle,
  BookOpen,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { ProductCard } from "../components/ProductCard";
import { MOCK_BLOGS } from "../data/mockData";

export const HomeView: React.FC = () => {
  const {
    products,
    categories,
    setCurrentView,
    setSelectedProductId,
    setSelectedCategorySlug,
    setSearchQuery,
    formatPrice,
    cmsFaqs,
    cmsStores,
    cmsStories,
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

  const flashSaleProducts = products.filter((p) => p.isFlashSale);
  const bestSellerProducts = products.filter((p) => p.isBestSeller);
  const coffeeBeansProducts = products.filter((p) => p.categorySlug === "beans" || p.categorySlug === "drip-bag");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      setSearchQuery(heroSearch);
      setCurrentView("menu");
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO SECTION WITH PREMIUM BANNER & SEARCH */}
      <section className="relative min-h-[580px] lg:min-h-[640px] bg-zinc-950 rounded-3xl overflow-hidden mx-4 sm:mx-6 lg:mx-8 mt-4 shadow-2xl flex items-center border border-zinc-800">
        {/* Background Image / Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1920&q=80"
            alt="CoffeeVerse Roastery"
            className="w-full h-full object-cover object-center opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>THE ULTIMATE INDONESIAN SPECIALTY ROASTERY</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white font-display leading-[1.1] tracking-tight">
              Nikmati Cita Rasa <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500">
                Kopi Berkelas Dunia.
              </span>
            </h1>

            <p className="text-zinc-300 text-base sm:text-lg leading-relaxed max-w-xl">
              Dari kebun pegunungan Indonesia hingga ke cangkir Anda. Nikmati biji kopi pilihan 100% Arabika, diseduh oleh barista juara dunia dengan teknologi roasting presisi.
            </p>

            {/* Quick Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative max-w-lg">
              <div className="relative flex items-center">
                <Search className="w-5 h-5 text-amber-500 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari Aren Velvet Latte, V60 Gayo, Peralatan Seduh..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="w-full bg-zinc-900/90 border border-zinc-700/80 rounded-2xl pl-12 pr-32 py-4 text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 backdrop-blur-md shadow-2xl"
                />
                <button
                  type="submit"
                  className="absolute right-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-5 py-2.5 rounded-xl text-xs transition-colors shadow-md flex items-center gap-1"
                >
                  <span>Cari</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            {/* Hero Quick Highlights */}
            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-zinc-400 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-amber-500" />
                <span>Pengiriman Instant 30 Menit</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-amber-500" />
                <span>Garansi Segar Sangrai (Roast Date)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-amber-500" />
                <span>Loyalty Reward Points</span>
              </div>
            </div>
          </div>

          {/* AI Barista Hero Feature Card */}
          <div className="lg:col-span-5">
            <div className="bg-gradient-to-b from-zinc-900/90 to-zinc-950/90 border border-amber-500/30 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: "8s" }} />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-sm">CoffeeVerse AI Barista</h3>
                    <p className="text-xs text-amber-400 font-medium">Personalized Coffee Matcher</p>
                  </div>
                </div>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  ONLINE
                </span>
              </div>

              <div className="bg-zinc-950/80 rounded-2xl p-4 border border-zinc-800 text-xs text-zinc-300 space-y-2">
                <p className="font-semibold text-amber-300">"Bingung mau pesan kopi apa hari ini?"</p>
                <p className="text-zinc-400 leading-relaxed">
                  Beri tahu rasa kesukaan Anda (pahit, manis, buah-buahan, atau bersusu) dan AI Master Barista kami akan memadukan racikan terbaik!
                </p>
              </div>

              <button
                onClick={() => setCurrentView("ai-barista")}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-extrabold py-3.5 rounded-2xl text-sm transition-all shadow-lg flex items-center justify-center gap-2 group"
              >
                <span>Coba AI Barista Matcher</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display">
              Kategori Favorit
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Jelajahi keberagaman varian racikan racikan espresso hingga peralatan seduh.
            </p>
          </div>
          <button
            onClick={() => setCurrentView("menu")}
            className="text-amber-600 dark:text-amber-400 font-bold text-sm flex items-center gap-1 hover:underline"
          >
            Lihat Semua ({categories.length})
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex overflow-x-auto pb-3 pt-1 snap-x scrollbar-none sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-9 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategorySlug(cat.slug);
                setCurrentView("menu");
              }}
              className="flex-shrink-0 w-28 sm:w-auto snap-start group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 text-center hover:border-amber-500 dark:hover:border-amber-500 transition-all shadow-sm hover:shadow-md flex flex-col items-center justify-between h-32"
            >
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 mb-2 group-hover:scale-110 transition-transform">
                <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-xs text-zinc-900 dark:text-white line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400">
                {cat.name}
              </span>
              <span className="text-[10px] text-zinc-400 font-medium">{cat.itemCount} item</span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. FLASH SALE & LIMITED EDITION BANNER */}
      {flashSaleProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-rose-950 via-zinc-900 to-amber-950 border border-rose-500/30 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 border-b border-rose-500/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-rose-600 text-white rounded-2xl shadow-lg animate-bounce">
                  <Flame className="w-6 h-6 fill-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-white font-display">Flash Sale Kopi Hari Ini</h2>
                    <span className="bg-rose-500 text-white text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                      LIMITED TIME
                    </span>
                  </div>
                  <p className="text-xs text-rose-200/80 mt-0.5">Dapatkan penawaran harga terhemat khusus hari ini!</p>
                </div>
              </div>

              {/* Countdown Timer Visual */}
              <div className="flex items-center gap-1.5 text-white font-mono text-xs font-bold bg-zinc-950/80 px-4 py-2 rounded-2xl border border-rose-500/30">
                <Clock className="w-4 h-4 text-rose-400" />
                <span>Berakhir dalam:</span>
                <span className="bg-rose-600 text-white px-2 py-0.5 rounded">03</span>:
                <span className="bg-rose-600 text-white px-2 py-0.5 rounded">45</span>:
                <span className="bg-rose-600 text-white px-2 py-0.5 rounded">12</span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
              {flashSaleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. BEST SELLER PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-amber-600 dark:text-amber-400 font-extrabold text-xs tracking-widest uppercase">
              TOP FAVORITE
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display">
              Best Seller & Signature Brews
            </h2>
          </div>
          <button
            onClick={() => setCurrentView("menu")}
            className="text-amber-600 dark:text-amber-400 font-bold text-sm flex items-center gap-1 hover:underline"
          >
            Lihat Semua Menu
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {bestSellerProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. COFFEE BEANS & SINGLE ORIGIN RESERVE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-amber-950/20 dark:bg-zinc-900/60 border border-amber-800/30 rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/30">
                100% SINGLE ORIGIN SPECIALTY
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display mt-2">
                Koleksi Biji Kopi Sangrai Fresher
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-xl">
                Biji kopi segar disangrai langsung di Roastery CoffeeVerse Senopati dengan keterangan Roast Date transparan.
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedCategorySlug("beans");
                setCurrentView("menu");
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-6 py-3 rounded-2xl text-sm transition-colors shadow-md self-start md:self-auto"
            >
              Jelajahi Biji Kopi
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
            {coffeeBeansProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. OUR CRAFT & STORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden aspect-video shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=80"
              alt="Craftsmanship"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-zinc-950/20 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center shadow-2xl cursor-pointer hover:scale-110 transition-transform">
                <Play className="w-6 h-6 fill-zinc-950 ml-1" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-extrabold tracking-widest text-amber-600 dark:text-amber-400 uppercase">
              CERITA KAMI
            </span>
            <h2 className="text-3xl font-black text-zinc-900 dark:text-white font-display leading-tight">
              Komitmen Kualitas Dari Kebun Petani Lokal
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              CoffeeVerse didirikan atas kecintaan terhadap kekayaan kopi Nusantara. Kami bekerja sama secara langsung dengan lebih dari 40 kelompok tani kopi di Sumatra, Jawa, Bali, Toraja, hingga Papua dengan harga fair trade.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950">
                <span className="text-2xl font-black text-amber-600 dark:text-amber-400">100%</span>
                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">Arabika Specialty Grade</p>
              </div>
              <div className="border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950">
                <span className="text-2xl font-black text-amber-600 dark:text-amber-400">4.9 / 5.0</span>
                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">Ulasan Kepuasan Pelanggan</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Linimasa / Chronological Timeline */}
        {cmsStories.filter((s) => s.status === "Published").length > 0 && (
          <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-10 shadow-sm space-y-10">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <h3 className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white font-display">Linimasa Cerita Perjalanan Kami</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Dari cikal bakal micro-roastery lokal hingga inovasi AI Barista modern demi secangkir kesempurnaan.
              </p>
            </div>

            <div className="relative border-l-2 border-zinc-300 dark:border-zinc-800 ml-4 sm:ml-8 md:mx-auto md:max-w-4xl space-y-12">
              {cmsStories
                .filter((s) => s.status === "Published")
                .sort((a, b) => a.year - b.year)
                .map((story) => (
                  <div key={story.id} className="relative pl-6 sm:pl-10">
                    <span className="absolute -left-[11px] top-1.5 w-5 h-5 rounded-full bg-amber-500 border-4 border-white dark:border-zinc-950 shadow-md flex items-center justify-center" />
                    
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                      <div className="md:col-span-3 space-y-1">
                        <span className="inline-block bg-amber-500 text-zinc-950 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                          Tahun {story.year}
                        </span>
                        <h4 className="text-base font-black text-zinc-900 dark:text-white pt-1">{story.title}</h4>
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-bold">{story.subtitle}</p>
                      </div>

                      <div className="md:col-span-5 text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                        {story.content}
                      </div>

                      <div className="md:col-span-4 rounded-xl overflow-hidden shadow-sm aspect-video border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
                        {story.videoUrl ? (
                          <iframe
                            src={story.videoUrl}
                            title={story.title}
                            className="w-full h-full"
                            allowFullScreen
                          />
                        ) : (
                          <img
                            src={story.photo}
                            alt={story.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </section>

      {/* 7. STORE LOCATIONS PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display">
              Kunjungi Store & Roastery Kami
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Rasakan ambience cafe modern dan seduhan hangat barista secara langsung.
            </p>
          </div>
          <button
            onClick={() => setCurrentView("locations")}
            className="text-amber-600 dark:text-amber-400 font-bold text-sm flex items-center gap-1 hover:underline"
          >
            Lihat Semua Outlet
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cmsStores
            .filter((s) => s.status === "Published")
            .slice(0, 3)
            .map((store) => (
              <div
                key={store.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
              >
                {store.photo && (
                  <div className="h-44 w-full overflow-hidden shrink-0">
                    <img
                      src={store.photo}
                      alt={store.name}
                      className="w-full h-full object-cover hover:scale-105 transition-all duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col justify-between flex-1 space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-bold text-zinc-900 dark:text-white text-base">{store.name}</h3>
                    <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      {store.address}
                    </p>
                    {store.description && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                        {store.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1 bg-zinc-50 dark:bg-zinc-950 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">⏰ {store.hours}</p>
                      <p>📞 {store.phone}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      {store.isDriveThru && (
                        <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                          Drive-Thru Ready
                        </span>
                      )}
                      {store.hasSeating && (
                        <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                          Dine-in Available
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-100 dark:border-zinc-800 pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Pusat Bantuan & FAQ</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-display">
                Pertanyaan Yang Sering Diajukan
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                Temukan jawaban seputar prosedur pengiriman segar, panduan racikan barista, serta kemudahan program loyalitas member CoffeeVerse.
              </p>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {["Semua", "Pengiriman", "Tips Menyeduh", "Keuntungan Member"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFaqCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    faqCategoryFilter === cat
                      ? "bg-amber-500 text-zinc-950 border-amber-400 shadow-sm"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-amber-500/50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Accordion List */}
          <div className="space-y-3">
            {sortedFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              let IconComponent = HelpCircle;
              if (faq.category === "Pengiriman") IconComponent = Truck;
              else if (faq.category === "Tips Menyeduh") IconComponent = Coffee;
              else if (faq.category === "Keuntungan Member") IconComponent = Award;

              return (
                <div
                  key={faq.id}
                  className={`border rounded-2xl transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? "bg-amber-50/50 dark:bg-zinc-950/80 border-amber-500/40 dark:border-amber-500/40 shadow-sm"
                      : "bg-zinc-50/60 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  {/* Question Header Trigger */}
                  <button
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 focus:outline-none"
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                          isOpen
                            ? "bg-amber-500 text-zinc-950 border-amber-400"
                            : "bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 border-zinc-200 dark:border-zinc-800"
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>

                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-0.5">
                          {faq.category}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white leading-snug">
                          {faq.question}
                        </h3>
                      </div>
                    </div>

                    <div
                      className={`p-1.5 rounded-xl border transition-transform duration-300 shrink-0 ${
                        isOpen
                          ? "rotate-180 bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30"
                          : "bg-white dark:bg-zinc-900 text-zinc-400 border-zinc-200 dark:border-zinc-800"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {/* Accordion Content Panel */}
                  {isOpen && (
                    <div className="px-4 pb-5 sm:px-5 sm:pb-5 pt-1 border-t border-amber-500/10 dark:border-zinc-800/60 animate-in fade-in duration-200">
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed pl-12 pt-4">
                        {faq.answer}
                      </p>

                      {/* Quick contextual action callout */}
                      <div className="mt-3 pl-12 flex items-center gap-3">
                        {faq.category === "Pengiriman" && (
                          <button
                            onClick={() => setCurrentView("menu")}
                            className="text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center gap-1 hover:underline"
                          >
                            <span>Pesan Kopi Fresh Now</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {faq.category === "Tips Menyeduh" && (
                          <button
                            onClick={() => setCurrentView("ai-barista")}
                            className="text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center gap-1 hover:underline"
                          >
                            <span>Konsultasi Resep AI Barista</span>
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                          </button>
                        )}

                        {faq.category === "Keuntungan Member" && (
                          <button
                            onClick={() => setCurrentView("user-login")}
                            className="text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center gap-1 hover:underline"
                          >
                            <span>Masuk / Daftar Akun Member</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>
    </div>
  );
};
