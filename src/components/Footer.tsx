import React, { useState } from "react";
import { Coffee, MapPin, Phone, Mail, Instagram, Facebook, Twitter, ShieldCheck, Heart, CheckCircle2 } from "lucide-react";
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
      setTimeout(() => setSubSuccess(false), 5000);
    }
  };

  return (
    <footer className="bg-zinc-950 text-zinc-300 pt-16 pb-8 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-zinc-800">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-amber-950 rounded-[10px] flex items-center justify-center text-amber-400">
                  <Coffee className="w-5 h-5" />
                </div>
              </div>
              <span className="text-2xl font-black text-white font-display">
                Coffee<span className="text-amber-500">Verse</span>
              </span>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
              Destinasi utama bagi penikmat kopi spesialti Indonesia. Menghadirkan biji kopi pilihan dari petani lokal hingga varian internasional dengan proses roasting presisi tinggi.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#instagram" className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-400 hover:border-amber-500/50 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#facebook" className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-400 hover:border-amber-500/50 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#twitter" className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-400 hover:border-amber-500/50 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Nav */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase font-display text-amber-400">
              Eksplorasi
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <button onClick={() => setCurrentView("menu")} className="hover:text-amber-400 transition-colors">
                  Menu Signature
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("menu")} className="hover:text-amber-400 transition-colors">
                  Biji Kopi Single Origin
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("ai-barista")} className="hover:text-amber-400 transition-colors">
                  AI Barista Recommendation
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("locations")} className="hover:text-amber-400 transition-colors">
                  Lokasi Outlet Roastery
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("blog")} className="hover:text-amber-400 transition-colors">
                  Panduan Seduh & Blog
                </button>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase font-display text-amber-400">
              Layanan & Bantuan
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <button onClick={() => setCurrentView("user-dashboard")} className="hover:text-amber-400 transition-colors">
                  Lacak Pesanan
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("user-dashboard")} className="hover:text-amber-400 transition-colors">
                  Program Loyalty Points
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("user-login")} className="hover:text-amber-400 transition-colors">
                  Masuk Akun Pelanggan
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("admin-login")} className="hover:text-amber-400 font-bold text-amber-500 transition-colors">
                  Portal Admin Store 🛡️
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView("blog")} className="hover:text-amber-400 transition-colors">
                  Karir & Partnership
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase font-display text-amber-400">
              Newsletter Kopi
            </h4>
            <p className="text-xs text-zinc-400">
              Dapatkan voucher diskon 20% & update batch roasting biji kopi terbaru setiap minggu.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Masukkan email Anda..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs py-2 rounded-xl transition-colors shadow-sm"
              >
                Langganan Sekarang
              </button>
            </form>

            {subSuccess && (
              <div className="flex items-center gap-1.5 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-600/40 text-emerald-300 text-[11px] animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Terima kasih! Email Anda telah terdaftar untuk Newsletter & langsung terusan ke Admin.</span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Partners & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Pembayaran Aman dengan QRIS, GoPay, ShopeePay, Bank Transfer & Visa/Mastercard</span>
          </div>

          <p className="flex items-center gap-1">
            © 2026 CoffeeVerse Roastery. Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Coffee Lovers.
          </p>
        </div>
      </div>
    </footer>
  );
};
