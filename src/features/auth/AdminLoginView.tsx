import React, { useState } from "react";
import { ShieldCheck, Lock, Mail, ArrowRight, ArrowLeft, Coffee } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { BrandLogo } from "../../components/brand";
import flagshipCafeImg from "../../assets/images/flagship_cafe_space_1798456583488.jpg";

export const AdminLoginView: React.FC = () => {
  const { login, loginWithGoogle, setCurrentView, setNotification } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<"Head Roaster" | "Store Manager" | "Owner">(
    "Owner"
  );
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      const res = login(email || "admin@coffeeverse.com", password, "admin");
      if (!res.success) {
        setFormError(res.message);
      } else {
        setNotification({
          id: Date.now().toString(),
          message: res.message,
          type: "success",
        });
      }
    }, 250);
  };

  const handleGoogleAdminSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const res = await loginWithGoogle("admin");
    setGoogleLoading(false);
    if (!res.success) {
      setFormError(res.message);
    } else {
      setNotification({
        id: Date.now().toString(),
        message: res.message,
        type: "success",
      });
    }
  };

  const handlePreviewAdmin = () => {
    const res = login("admin@coffeeverse.com", "adminPASS2026", "admin");
    if (res.success) {
      setNotification({
        id: Date.now().toString(),
        message: res.message,
        type: "success",
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] grid grid-cols-1 lg:grid-cols-12 bg-[#21140F] text-[#F5EBDD]">
      {/* Left Architectural Roastery Visual */}
      <div className="relative hidden lg:flex lg:col-span-6 overflow-hidden bg-[#180E0A]">
        <img
          src={flagshipCafeImg}
          alt="Ruang flagship roastery CoffeeVerse Elite"
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#21140F] via-[#21140F]/55 to-[#21140F]/25" />

        <div className="absolute top-10 left-12">
          <BrandLogo
            variant="horizontal"
            tone="light"
            size="md"
            subtitle="Roastery Operations"
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-12 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C89B5C]">
            Manajemen Roastery & CMS
          </p>
          <h2 className="font-display text-4xl font-semibold text-[#F5EBDD] leading-tight max-w-md">
            Satu ruang kerja untuk katalog, artikel, dan operasional gerai.
          </h2>
          <p className="text-sm text-stone-300 max-w-md leading-relaxed">
            Kelola menu musiman, panduan seduh, lokasi store, voucher, dan sinkronisasi data
            Firebase dari satu panel terpadu.
          </p>
        </div>
      </div>

      {/* Right Admin Form */}
      <div className="lg:col-span-6 flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md space-y-7">
          <button
            type="button"
            onClick={() => setCurrentView("home")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Website
          </button>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C89B5C]">
              <BrandLogo variant="symbol" tone="light" size="xs" />
              <ShieldCheck className="w-3.5 h-3.5" />
              Portal Pengelola
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#F5EBDD] tracking-tight">
              Masuk Admin CoffeeVerse Elite
            </h1>
            <p className="text-sm text-stone-400">
              Gunakan akun Google Admin yang terverifikasi untuk mengelola database Firestore secara
              penuh.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleAdminSignIn}
            disabled={googleLoading}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-stone-950 font-semibold py-3 rounded-lg text-sm flex items-center justify-center gap-2.5 transition-colors"
          >
            {googleLoading ? (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-stone-950 border-t-transparent" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#1c1917"
                  d="M12 10.2v3.8h5.3c-.2 1.2-.9 2.2-1.9 2.9l3 2.3c1.8-1.6 2.8-4 2.8-6.9 0-.7-.1-1.3-.2-2H12z"
                />
                <path
                  fill="#1c1917"
                  d="M6.6 14.3l-.7.5-2.4 1.9C5 19.7 8.2 21.8 12 21.8c2.7 0 5-.9 6.6-2.4l-3-2.3c-.9.6-2.1 1-3.6 1-2.8 0-5.1-1.9-5.9-4.4l.5.6z"
                />
                <path
                  fill="#1c1917"
                  d="M3.5 7.3C2.6 9.1 2.6 11.2 3.5 13l3.1-2.4c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9L3.5 7.3z"
                />
                <path
                  fill="#1c1917"
                  d="M12 6.2c1.5 0 2.9.5 3.9 1.5l2.9-2.9C17 3.2 14.7 2.2 12 2.2c-3.8 0-7 2.1-8.5 5.1l3.1 2.4c.8-2.5 3.1-3.5 5.4-3.5z"
                />
              </svg>
            )}
            <span>Masuk Admin dengan Google</span>
          </button>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-stone-800" />
            <span className="mx-3 text-[11px] font-medium uppercase tracking-wider text-stone-500">
              akses kredensial lokal
            </span>
            <div className="flex-grow border-t border-stone-800" />
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800/70 text-xs text-rose-200">
              {formError}
            </div>
          )}

          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(["Owner", "Head Roaster", "Store Manager"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRole(r)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    selectedRole === r
                      ? "bg-stone-800 text-amber-300 border-amber-500/60"
                      : "bg-stone-900 text-stone-400 border-stone-800 hover:border-stone-700"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1.5">
                Email Manajemen
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="admin@coffeeverse.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-stone-100 hover:bg-white text-stone-950 font-semibold py-3 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-stone-900 border-t-transparent" />
              ) : (
                <>
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-stone-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-stone-400">
            <button
              type="button"
              onClick={handlePreviewAdmin}
              className="font-medium text-amber-400 hover:underline text-left"
            >
              Masuk mode pratinjau Admin
            </button>
            <button
              type="button"
              onClick={() => setCurrentView("user-login")}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Coffee className="w-3.5 h-3.5" />
              Portal Pelanggan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
