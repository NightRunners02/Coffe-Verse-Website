import React, { useState } from "react";
import { ShieldCheck, Lock, Mail, Key, Sparkles, ArrowRight, Activity, Server, AlertTriangle, Coffee, CheckCircle2 } from "lucide-react";
import { useApp } from "../context/AppContext";

export const AdminLoginView: React.FC = () => {
  const { login, setCurrentView, setNotification } = useApp();

  const [email, setEmail] = useState("admin@coffeeverse.com");
  const [password, setPassword] = useState("adminPASS2026");
  const [twoFactorPin, setTwoFactorPin] = useState("884912");
  const [selectedAdminRole, setSelectedAdminRole] = useState<"Head Roaster" | "Store Manager" | "Owner">("Head Roaster");
  const [loading, setLoading] = useState(false);

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      login(email, password, "admin");
    }, 450);
  };

  const handleFillDemoAdmin = () => {
    setEmail("admin@coffeeverse.com");
    setPassword("adminPASS2026");
    login("admin@coffeeverse.com", "adminPASS2026", "admin");
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-zinc-900 border border-amber-500/30 rounded-3xl overflow-hidden shadow-2xl relative">
        
        {/* Glow ambient background effects */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Left Side: Enterprise Operations Panel */}
        <div className="lg:col-span-5 bg-gradient-to-b from-zinc-950 via-zinc-900 to-amber-950/40 p-8 text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-800">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/40 px-3 py-1 rounded-full text-amber-400 text-[11px] font-extrabold uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              Enterprise Control Room
            </div>

            <div>
              <h2 className="text-2xl font-black font-display text-white tracking-tight">
                CoffeeVerse Admin & Roastery Management
              </h2>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Portal manajemen terpusat untuk inventaris biji kopi, pemantauan transaksi POS outlet, pengaturan voucher, dan analitik penjualan real-time.
              </p>
            </div>

            {/* Live Operational Metrics */}
            <div className="space-y-2.5 pt-4 border-t border-zinc-800">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
                Live Network Status
              </span>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-bold text-zinc-200">System Gateway</span>
                </div>
                <span className="text-[11px] text-emerald-400 font-mono font-bold">100% Online</span>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-bold text-zinc-200">Active Outlets</span>
                </div>
                <span className="text-[11px] text-amber-400 font-mono font-bold">6 Outlets Sync</span>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-bold text-zinc-200">Daily Transactions</span>
                </div>
                <span className="text-[11px] text-zinc-300 font-mono">1,420 Orders Today</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-800 text-[11px] text-zinc-500 space-y-1">
            <p className="flex items-center gap-1 text-zinc-400">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Akses Khusus Personnel Berwenang
            </p>
            <p>IP Logging & Audit Trail aktif untuk keamanan data enterprise.</p>
          </div>
        </div>

        {/* Right Side: Admin Authentication Form */}
        <div className="lg:col-span-7 p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-800">
              <div>
                <h3 className="text-lg font-black text-white font-display">Masuk Portal Admin</h3>
                <p className="text-xs text-zinc-400">Silakan verifikasi kredensial manajemen Anda.</p>
              </div>

              {/* Demo Fill Admin */}
              <button
                type="button"
                onClick={handleFillDemoAdmin}
                className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold px-3 py-1.5 rounded-xl border border-amber-500/40 transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Demo Admin</span>
              </button>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              {/* Role Selection Tabs */}
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-2">
                  Pilih Tingkat Otorisasi Admin
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Head Roaster", "Store Manager", "Owner"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedAdminRole(r)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedAdminRole === r
                          ? "bg-amber-500 text-zinc-950 border-amber-400 shadow-md"
                          : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Email Korporat Admin
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="admin@coffeeverse.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Master Password */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Kata Sandi Akses Manajemen
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* 2FA Authenticator Code */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1 flex items-center justify-between">
                  <span>Kode Security 2FA (6-Digit PIN)</span>
                  <span className="text-[10px] text-amber-400 font-semibold">Wajib untuk Head Admin</span>
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="884912"
                    value={twoFactorPin}
                    onChange={(e) => setTwoFactorPin(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white font-mono tracking-widest focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Security confirmation badge */}
              <div className="p-3 bg-zinc-950/90 border border-amber-500/20 rounded-2xl flex items-center gap-2 text-xs text-zinc-400">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Terhubung dengan Sesi Terenkripsi SSL 256-bit</span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-black py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xl transition-all border border-amber-300/40"
              >
                {loading ? (
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-zinc-950 border-t-transparent" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Masuk ke Admin Control Center</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Switch back to Customer Login */}
          <div className="mt-8 pt-4 border-t border-zinc-800 text-center">
            <p className="text-xs text-zinc-500">
              Bukan pengelola toko?{" "}
              <button
                type="button"
                onClick={() => setCurrentView("user-login")}
                className="font-bold text-amber-400 hover:underline inline-flex items-center gap-1 ml-1"
              >
                <Coffee className="w-3.5 h-3.5" />
                Kembali ke Portal Pelanggan Kopi
              </button>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
