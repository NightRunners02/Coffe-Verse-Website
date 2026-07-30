import React, { useState } from "react";
import { Coffee, Lock, Mail, User, Phone, Eye, EyeOff, Sparkles, ArrowRight, ShieldCheck, CheckCircle2, KeyRound } from "lucide-react";
import { useApp } from "../context/AppContext";

export const UserLoginView: React.FC = () => {
  const { login, register, setCurrentView, setNotification } = useApp();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form State
  const [email, setEmail] = useState("alvina.pradipta@gmail.com");
  const [password, setPassword] = useState("coffee12345");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      if (isRegisterMode) {
        if (!name.trim() || !email.trim() || !phone.trim()) {
          setNotification({
            id: Date.now().toString(),
            message: "Mohon lengkapi seluruh formulir pendaftaran.",
            type: "error",
          });
          return;
        }
        register(name, email, phone, password);
        setNotification({
          id: Date.now().toString(),
          message: `Pendaftaran akun baru berhasil! Akun Anda telah siap dengan status bersih/kosong.`,
          type: "success",
        });
        setCurrentView("user-dashboard");
      } else {
        const res = login(email, password, "customer");
        if (!res.success) {
          setNotification({
            id: Date.now().toString(),
            message: res.message,
            type: "error",
          });
        } else {
          setNotification({
            id: Date.now().toString(),
            message: res.message,
            type: "success",
          });
        }
      }
    }, 400);
  };

  const handleDemoFillCustomer = () => {
    setEmail("alvina.pradipta@gmail.com");
    setPassword("coffee12345");
    login("alvina.pradipta@gmail.com", "coffee12345", "customer");
  };

  const handleForgotPassword = () => {
    setNotification({
      id: Date.now().toString(),
      message: "Instruksi reset kata sandi telah dikirimkan ke email Anda.",
      type: "info",
    });
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-zinc-50 dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
        
        {/* Left Visual Brand Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-amber-950 via-zinc-900 to-amber-900 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/30 px-3 py-1 rounded-full text-amber-300 text-[11px] font-extrabold uppercase tracking-wider">
              <Coffee className="w-3.5 h-3.5 text-amber-400" />
              Portal Pelanggan Elite
            </div>

            <div>
              <h2 className="text-3xl font-black font-display tracking-tight leading-tight">
                Nikmati Pengalaman Kopi Terbaik
              </h2>
              <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                Akses koleksi single origin eksklusif, kumpulkan reward poin, dan nikmati layanan AI Barista personal dalam satu akun CoffeeVerse.
              </p>
            </div>

            {/* Feature Perks */}
            <div className="space-y-3 pt-4 border-t border-amber-800/40">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 text-amber-300 font-bold text-xs">
                  💎
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Member Tier & Rewards</h4>
                  <p className="text-[11px] text-zinc-400">Dapatkan cashback poin dari setiap cangkir kopi.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 text-amber-300 font-bold text-xs">
                  🤖
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Smart AI Barista</h4>
                  <p className="text-[11px] text-zinc-400">Rekomendasi takaran & grind size sesuai selera Anda.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 text-amber-300 font-bold text-xs">
                  🚀
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Lacak Kurir Instant</h4>
                  <p className="text-[11px] text-zinc-400">Pengiriman biji fresh roasted langsung ke pintu Anda.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-amber-800/40 text-[11px] text-zinc-400 relative z-10 flex items-center justify-between">
            <span>© 2026 CoffeeVerse Roastery</span>
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Secure SSL
            </span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 flex flex-col justify-between">
          <div>
            {/* Header Switcher Tabs */}
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-6">
              <div className="flex gap-4">
                <button
                  onClick={() => setIsRegisterMode(false)}
                  className={`text-sm font-black transition-all pb-1 relative ${
                    !isRegisterMode
                      ? "text-zinc-900 dark:text-white border-b-2 border-amber-500"
                      : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  }`}
                >
                  Masuk Akun
                </button>
                <button
                  onClick={() => setIsRegisterMode(true)}
                  className={`text-sm font-black transition-all pb-1 relative ${
                    isRegisterMode
                      ? "text-zinc-900 dark:text-white border-b-2 border-amber-500"
                      : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  }`}
                >
                  Daftar Akun Baru
                </button>
              </div>

              {/* Demo Auto-fill Button */}
              <button
                type="button"
                onClick={handleDemoFillCustomer}
                className="bg-amber-100 dark:bg-amber-950/80 hover:bg-amber-200 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-200 text-xs font-bold px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-800 transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Demo User (Alvina)</span>
              </button>
            </div>

            {/* Form Container */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegisterMode && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Masukkan nama lengkap Anda"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {isRegisterMode && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder="+62 812-xxxx-xxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Kata Sandi
                  </label>
                  {!isRegisterMode && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] font-bold text-amber-600 hover:underline"
                    >
                      Lupa kata sandi?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {!isRegisterMode && (
                <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-zinc-300 text-amber-500 focus:ring-amber-500"
                    />
                    <span>Ingat saya di perangkat ini</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                {loading ? (
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-zinc-950 border-t-transparent" />
                ) : (
                  <>
                    <span>{isRegisterMode ? "Daftar Akun Baru" : "Masuk ke Akun Saya"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Social Logins */}
            <div className="mt-6">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800"></div>
                <span className="flex-shrink mx-3 text-[11px] font-bold text-zinc-400 uppercase">
                  Atau masuk dengan
                </span>
                <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800"></div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => login("google.user@gmail.com", "google", "customer")}
                  className="bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center gap-2 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.6 14.8c-.2-.7-.4-1.4-.4-2.2s.2-1.5.4-2.2L1.9 7.5C.7 9.9 0 10.9 0 12s.7 2.1 1.9 4.5l3.7-2.7z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
                    />
                  </svg>
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => login("apple.user@icloud.com", "apple", "customer")}
                  className="bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center gap-2 transition-colors"
                >
                  <AppleIcon className="w-4 h-4 text-zinc-900 dark:text-white" />
                  <span>Apple ID</span>
                </button>
              </div>
            </div>
          </div>

          {/* Switch to Admin Login footer */}
          <div className="mt-8 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-center">
            <p className="text-xs text-zinc-500">
              Pengelola toko atau staff roastery?{" "}
              <button
                type="button"
                onClick={() => setCurrentView("admin-login")}
                className="font-bold text-amber-600 hover:underline inline-flex items-center gap-1 ml-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Masuk Portal Admin Enterprise
              </button>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

const AppleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.67-.82 1.13-1.96.99-3.12-1 .04-2.22.67-2.92 1.49-.62.72-1.16 1.88-.99 3.01 1.12.09 2.26-.56 2.92-1.38z" />
  </svg>
);
