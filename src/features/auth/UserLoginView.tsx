import React, { useState } from "react";
import {
  Lock,
  Mail,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { BrandLogo } from "../../components/brand";
import loginEditorialImg from "../../assets/images/login_coffee_editorial_1798456580487.jpg";

export const UserLoginView: React.FC = () => {
  const { login, loginWithGoogle, register, setCurrentView, setNotification } = useApp();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setLoading(true);

    window.setTimeout(() => {
      setLoading(false);
      if (isRegisterMode) {
        if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
          setFormError("Lengkapi seluruh data pendaftaran (kata sandi minimal 6 karakter).");
          return;
        }
        register(name.trim(), email.trim(), phone.trim(), password);
        setNotification({
          id: Date.now().toString(),
          message: "Akun berhasil dibuat. Selamat datang di CoffeeVerse!",
          type: "success",
        });
        setCurrentView("user-dashboard");
      } else {
        const res = login(email, password, "customer");
        if (!res.success) {
          setFormError(res.message);
        } else {
          setNotification({
            id: Date.now().toString(),
            message: res.message,
            type: "success",
          });
        }
      }
    }, 250);
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const res = await loginWithGoogle("customer");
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

  const handleDemoFillCustomer = () => {
    setFormError(null);
    const res = login("alvina.pradipta@gmail.com", "coffee12345", "customer");
    if (res.success) {
      setNotification({
        id: Date.now().toString(),
        message: res.message,
        type: "success",
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6] dark:bg-stone-950">
      {/* Left Editorial Photography Column */}
      <div className="relative hidden lg:flex lg:col-span-6 overflow-hidden bg-stone-900">
        <img
          src={loginEditorialImg}
          alt="Sajian specialty latte dan pastry pagi CoffeeVerse"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#21140F]/95 via-[#21140F]/45 to-[#21140F]/20" />

        <div className="absolute top-10 left-12">
          <BrandLogo variant="horizontal" tone="light" size="md" />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-12 space-y-4 text-[#F5EBDD]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5C99B]">
            CoffeeVerse Elite Membership
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight tracking-tight max-w-md">
            Setiap seduhan dimulai dari kurasi yang tenang.
          </h2>
          <p className="text-sm text-stone-200/90 max-w-md leading-relaxed">
            Simpan favorit Anda, lacak pengiriman biji kopi segar, dan konsultasikan selera dengan
            AI Master Barista kapan saja.
          </p>
        </div>
      </div>

      {/* Right Authentication Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md space-y-7">
          <button
            type="button"
            onClick={() => setCurrentView("home")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Beranda
          </button>

          <div className="space-y-2.5">
            <div className="lg:hidden">
              <BrandLogo variant="horizontal" tone="auto" size="sm" />
            </div>
            <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight">
              {isRegisterMode ? "Buat Akun Baru" : "Selamat Datang Kembali"}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {isRegisterMode
                ? "Gabung untuk menikmati poin loyalitas dan pengalaman seduh personal."
                : "Masuk dengan akun Google atau email terdaftar Anda."}
            </p>
          </div>

          {/* Primary Google Sign-In (Firebase Auth) */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 font-semibold py-3 rounded-lg text-sm flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
          >
            {googleLoading ? (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-stone-600 border-t-transparent" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
            )}
            <span>Lanjutkan dengan Google</span>
          </button>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-stone-200 dark:border-stone-800" />
            <span className="mx-3 text-[11px] font-medium uppercase tracking-wider text-stone-400">
              atau dengan email
            </span>
            <div className="flex-grow border-t border-stone-200 dark:border-stone-800" />
          </div>

          {/* Mode Tabs */}
          <div className="flex border-b border-stone-200 dark:border-stone-800 gap-6">
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(false);
                setFormError(null);
              }}
              className={`pb-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${
                !isRegisterMode
                  ? "text-stone-900 dark:text-white border-amber-600"
                  : "text-stone-400 hover:text-stone-700 dark:hover:text-stone-300 border-transparent"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(true);
                setFormError(null);
              }}
              className={`pb-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${
                isRegisterMode
                  ? "text-stone-900 dark:text-white border-amber-600"
                  : "text-stone-400 hover:text-stone-700 dark:hover:text-stone-300 border-transparent"
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-800 dark:text-rose-200">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap Anda"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>

            {isRegisterMode && (
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  Nomor WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="+62 812-xxxx-xxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg pl-10 pr-10 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                  className="absolute right-3 top-2.5 p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 font-semibold py-3 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
              ) : (
                <>
                  <span>{isRegisterMode ? "Daftar Sekarang" : "Masuk"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
            <button
              type="button"
              onClick={handleDemoFillCustomer}
              className="font-medium text-amber-700 dark:text-amber-400 hover:underline text-left"
            >
              Coba akun pratinjau pelanggan
            </button>
            <button
              type="button"
              onClick={() => setCurrentView("admin-login")}
              className="inline-flex items-center gap-1.5 font-medium text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Portal Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
