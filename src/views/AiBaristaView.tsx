import React, { useState } from "react";
import { Sparkles, Send, Coffee, RefreshCw, CheckCircle2, ArrowRight, Flame } from "lucide-react";
import { useApp } from "../context/AppContext";
import { ProductCard } from "../components/ProductCard";

export const AiBaristaView: React.FC = () => {
  const { products, setCurrentView, setSelectedProductId } = useApp();

  // Quiz preferences state
  const [coffeeType, setCoffeeType] = useState<string>("Espresso & Latte");
  const [roastLevel, setRoastLevel] = useState<string>("Medium Roast");
  const [likesMilk, setLikesMilk] = useState<boolean>(true);
  const [flavorNotes, setFlavorNotes] = useState<string[]>(["Chocolate", "Caramel"]);
  const [acidity, setAcidity] = useState<string>("Low");
  const [timeOfDay, setTimeOfDay] = useState<string>("Pagi Hari");

  const [promptInput, setPromptInput] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [aiReply, setAiReply] = useState<string | null>(null);

  const availableFlavorNotes = ["Chocolate", "Caramel", "Floral", "Fruity", "Nutty", "Vanilla", "Spicy", "Citrus"];

  const toggleFlavorNote = (note: string) => {
    setFlavorNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    );
  };

  const handleConsultBarista = async (mode: "quiz" | "custom") => {
    setIsGenerating(true);
    setAiReply(null);

    try {
      const response = await fetch("/api/ai-barista", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: mode === "custom" ? promptInput : undefined,
          preferences: {
            type: coffeeType,
            roast: roastLevel,
            milk: likesMilk,
            flavorNotes,
            acidity,
            timeOfDay,
          },
        }),
      });

      const data = await response.json();
      setAiReply(data.reply || "Barista kami telah menyiapkan rekomendasi kopi terbaik!");
    } catch (err) {
      console.error(err);
      setAiReply(
        "Berdasarkan rasa kesukaan Anda, kami sangat merekomendasikan **Aren Velvet Reserve** dan **Spanish Sea Salt Caramel Latte**!"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-zinc-900 to-amber-900 border border-amber-800/40 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-bold border border-amber-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>GEMINI 3.6 FLASH POWERED BARISTA</span>
          </div>
          <h1 className="text-3xl font-black font-display">AI Barista Matcher</h1>
          <p className="text-xs text-zinc-300 mt-2 max-w-xl">
            Sistem rekomendasi kopi cerdas yang menganalisis preferensi keasaman, rasa notes, hingga waktu minum favorit Anda.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Interactive Quiz Form */}
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6 shadow-sm">
          <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-3 flex items-center gap-2">
            <Coffee className="w-4 h-4 text-amber-500" />
            Preferensi Selera Kopi Anda
          </h2>

          <div className="space-y-4 text-xs">
            {/* Type */}
            <div className="space-y-1.5">
              <label className="font-bold text-zinc-800 dark:text-zinc-200">Jenis Sajian Favorit:</label>
              <div className="grid grid-cols-2 gap-2">
                {["Espresso & Latte", "Manual Brew V60", "Cold Brew Nitro", "Biji Kopi Fresh"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCoffeeType(t)}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                      coffeeType === t
                        ? "bg-amber-500 text-zinc-950 border-amber-500"
                        : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Milk Preference */}
            <div className="space-y-1.5">
              <label className="font-bold text-zinc-800 dark:text-zinc-200">Suka Kopi Bersusu?</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLikesMilk(true)}
                  className={`flex-1 p-2.5 rounded-xl border font-bold text-center transition-all ${
                    likesMilk
                      ? "bg-amber-500 text-zinc-950 border-amber-500"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                  }`}
                >
                  🥛 Suka Susu (Creamy)
                </button>
                <button
                  type="button"
                  onClick={() => setLikesMilk(false)}
                  className={`flex-1 p-2.5 rounded-xl border font-bold text-center transition-all ${
                    !likesMilk
                      ? "bg-amber-500 text-zinc-950 border-amber-500"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                  }`}
                >
                  ☕ Kopi Hitam (Black Only)
                </button>
              </div>
            </div>

            {/* Flavor Notes */}
            <div className="space-y-1.5">
              <label className="font-bold text-zinc-800 dark:text-zinc-200">Aroma & Flavor Notes Suka:</label>
              <div className="flex flex-wrap gap-1.5">
                {availableFlavorNotes.map((note) => (
                  <button
                    key={note}
                    type="button"
                    onClick={() => toggleFlavorNote(note)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                      flavorNotes.includes(note)
                        ? "bg-amber-500 text-zinc-950 shadow-sm"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    {note}
                  </button>
                ))}
              </div>
            </div>

            {/* Acidity */}
            <div className="space-y-1.5">
              <label className="font-bold text-zinc-800 dark:text-zinc-200">Tingkat Keasaman (Acidity):</label>
              <select
                value={acidity}
                onChange={(e) => setAcidity(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                <option value="Low">Low Acidity (Aman di Lambung)</option>
                <option value="Medium">Medium Acidity (Seimbang)</option>
                <option value="High Bright">High Bright Acidity (Fruity & Fresh)</option>
              </select>
            </div>

            <button
              onClick={() => handleConsultBarista("quiz")}
              disabled={isGenerating}
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black py-3.5 rounded-2xl text-xs transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sedang Meracik Rekomendasi...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Dapatkan Rekomendasi AI Barista</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Output & Consultation Stream */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm min-h-[480px]">
          <h2 className="text-base font-extrabold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-3 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Saran & Racikan AI Master Barista Alex
            </span>
            <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono font-bold px-2 py-0.5 rounded">
              GEMINI PRO
            </span>
          </h2>

          {aiReply ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-5 text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-line">
                {aiReply}
              </div>

              {/* Recommended Products Showcase */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Menu Yang Cocok Untuk Anda:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {products.slice(0, 2).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 space-y-4 text-zinc-400">
              <Coffee className="w-16 h-16 mx-auto text-amber-500/40" />
              <p className="text-xs max-w-sm mx-auto">
                Isi kuis selera kopi di sebelah kiri, atau ketik pertanyaan langsung untuk mulai konsultasi bersama AI Barista kami!
              </p>
            </div>
          )}

          {/* Custom Prompt Input Form */}
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (promptInput.trim()) handleConsultBarista("custom");
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Tanya Barista... (misal: Kopi apa yang paling enak diminum malam hari?)"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                className="flex-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl px-4 py-3 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                disabled={isGenerating}
                className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-5 py-3 rounded-2xl text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Tanya</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
