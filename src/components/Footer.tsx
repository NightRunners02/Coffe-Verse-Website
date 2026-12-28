import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useApp } from "../context/AppContext";

export const Footer: React.FC = () => {
  const { setCurrentView, subscribeNewsletter } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subSuccess, setSubSuccess] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    const ok = subscribeNewsletter(newsletterEmail);
    if (ok) {
      setSubSuccess(true);
      setNewsletterEmail("");
      window.setTimeout(() => setSubSuccess(false), 5000);
    }
  };

  return (
    <footer className="bg-stone-950 text-stone-300 pt-16 pb-10 border-t border-stone-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-stone-800/80">
          <div className="lg:col-span-2 space-y-4">
            <button
              onClick={() => setCurrentView("home")}
              className="font-display text-2xl font-semibold text-white tracking-tight"
            >
              Coffee<span className="text-amber-400">Verse</span>
            </button>
            <p className="text-stone-400 text-sm leading-relaxed max-w-sm">
              Roastery kopi spesialti Indonesia yang menghadirkan kurasi single origin segar dari
              petani Nusantara, disangrai presisi untuk setiap cangkir harian Anda.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-stone-400">
              Eksplorasi
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <button
                  onClick={() => setCurrentView("menu")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Menu & Biji Kopi
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView("ai-barista")}
                  className="hover:text-amber-400 transition-colors"
                >
                  AI Barista
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView("locations")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Lokasi Outlet
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView("ratings")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Rating & Ulasan
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView("blog")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Blog & Panduan Seduh
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-stone-400">
              Akun & Layanan
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <button
                  onClick={() => setCurrentView("user-dashboard")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Dashboard Pelanggan
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView("order-tracking")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Lacak Pesanan
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView("user-login")}
                  className="hover:text-amber-400 transition-colors"
                >
                  Masuk / Daftar
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView("admin-login")}
                  className="text-amber-400 hover:text-amber-300 font-medium transition-colors"
                >
                  Portal Admin
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-stone-400">
              Buletin Sangrai
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Kabar batch roasting terbaru dan penawaran musiman langsung ke email Anda.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="email@anda.com"
                className="w-full bg-stone-900 border border-stone-800 rounded-lg px-3.5 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs py-2 rounded-lg transition-colors"
              >
                Berlangganan
              </button>
            </form>
            {subSuccess && (
              <p className="flex items-center gap-1.5 text-emerald-400 text-xs pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Terdaftar ke buletin CoffeeVerse.
              </p>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>Pembayaran QRIS, Transfer Bank, GoPay, ShopeePay & Kartu</p>
          <p>© 2026 CoffeeVerse Elite Roastery</p>
        </div>
      </div>
    </footer>
  );
};
