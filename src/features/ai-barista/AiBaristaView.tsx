import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Send,
  Coffee,
  RefreshCw,
  Trash2,
  Thermometer,
  Scale,
  Sliders,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ProductCard } from "../../components/ProductCard";
import {
  clearAiChatHistory,
  saveAiChatMessage,
  subscribeAiChatHistory,
} from "../../services/firestoreService";
import pouroverV60Img from "../../assets/images/pourover_v60_craft_1798456579615.jpg";

interface BrewRecipe {
  method: string;
  ratio: string;
  temperature: string;
  grindSize: string;
  steps: string[];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedProductIds?: string[];
  brewRecipe?: BrewRecipe | null;
  followUpSuggestions?: string[];
}

const DEFAULT_PROMPTS = [
  "Kopi apa yang cocok diminum sore hari tanpa terlalu asam?",
  "Buatkan resep seduh V60 untuk biji single origin fruity.",
  "Rekomendasikan kopi susu manis gurih untuk pemula.",
];

export const AiBaristaView: React.FC = () => {
  const { products, cmsStores, coupons, cmsBlogs, firebaseUser } = useApp();

  // Taste preference state
  const [coffeeType, setCoffeeType] = useState<string>("Espresso & Latte");
  const [roastLevel, setRoastLevel] = useState<string>("Medium");
  const [likesMilk, setLikesMilk] = useState<boolean>(true);
  const [flavorNotes, setFlavorNotes] = useState<string[]>(["Chocolate", "Caramel"]);
  const [acidity, setAcidity] = useState<string>("Low");
  const [timeOfDay, setTimeOfDay] = useState<string>("Pagi Hari");

  // Conversation state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [promptInput, setPromptInput] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const availableFlavorNotes = [
    "Chocolate",
    "Caramel",
    "Floral",
    "Fruity",
    "Nutty",
    "Vanilla",
    "Spicy",
    "Citrus",
  ];

  // Sync saved chat history from Firestore when signed in with a verified Firebase account
  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const unsubscribe = subscribeAiChatHistory(firebaseUser.uid, (records) => {
      if (records.length > 0) {
        setMessages((prev) => {
          const localExtras = new Map<string, ChatMessage>(prev.map((m) => [m.id, m]));
          return records.map((r) => {
            const existing = localExtras.get(r.id);
            return {
              id: r.id,
              role: r.role,
              content: r.content,
              recommendedProductIds: r.recommendedIds || existing?.recommendedProductIds || [],
              brewRecipe: existing?.brewRecipe || null,
              followUpSuggestions: existing?.followUpSuggestions || [],
            };
          });
        });
      }
    });
    return () => unsubscribe();
  }, [firebaseUser]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isGenerating]);

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const toggleFlavorNote = (note: string) => {
    setFlavorNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    );
  };

  const handleSend = async (mode: "quiz" | "custom", explicitPrompt?: string) => {
    const queryText =
      mode === "custom"
        ? (explicitPrompt ?? promptInput).trim()
        : `${coffeeType} · ${roastLevel} · ${likesMilk ? "Dengan Susu" : "Hitam"} · Notes: ${
            flavorNotes.join(", ") || "Seimbang"
          } · Acidity ${acidity} · ${timeOfDay}`;

    if (mode === "custom" && !queryText) return;

    setErrorMsg(null);
    setIsGenerating(true);

    const userMsg: ChatMessage = {
      id: `local-u-${Date.now()}`,
      role: "user",
      content: queryText,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (mode === "custom" && explicitPrompt === undefined) {
      setPromptInput("");
    }

    const canSync = Boolean(firebaseUser && firebaseUser.emailVerified);
    if (canSync && firebaseUser) {
      saveAiChatMessage(firebaseUser.uid, "user", queryText).catch(() => {});
    }

    try {
      const response = await fetch("/api/ai-barista", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: mode === "custom" ? queryText : undefined,
          preferences: {
            type: coffeeType,
            roast: roastLevel,
            milk: likesMilk,
            flavorNotes,
            acidity,
            timeOfDay,
          },
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          catalog: products.slice(0, 30).map((p) => ({
            id: p.id,
            name: p.name,
            category: p.categorySlug,
            price: p.price,
            discountPrice: p.discountPrice,
            origin: p.origin,
            roastLevel: p.roastingLevel,
            tasteNotes: p.tasteNotes,
            description: p.description,
          })),
          stores: cmsStores
            .filter((s) => s.status === "Published")
            .slice(0, 8)
            .map((s) => ({
              name: s.name,
              city: s.city,
              address: s.address,
              hours: s.hours,
            })),
          coupons: coupons
            .filter((c) => c.isActive)
            .slice(0, 6)
            .map((c) => ({
              code: c.code,
              description: c.description,
              type: c.type,
              value: c.value,
            })),
          guides: cmsBlogs.slice(0, 8).map((b) => ({
            title: b.title,
            category: b.category,
            summary: b.summary,
          })),
        }),
      });

      const rawBody = await response.text();
      let data: {
        error?: string;
        reply?: string;
        recommendedProductIds?: string[];
        brewRecipe?: BrewRecipe | null;
        followUpSuggestions?: string[];
      } = {};

      if (rawBody) {
        try {
          data = JSON.parse(rawBody);
        } catch {
          const trimmed = rawBody.trim();
          if (trimmed.includes("FUNCTION_INVOCATION_FAILED")) {
            throw new Error(
              "Serverless function /api/ai-barista gagal dijalankan di Vercel. Silakan redeploy versi terbaru kode dan pastikan GEMINI_API_KEY sudah diatur di Vercel Environment Variables."
            );
          }
          if (!response.ok || trimmed.startsWith("The page") || trimmed.startsWith("<")) {
            throw new Error(
              "Endpoint /api/ai-barista belum merespons JSON dari server. Pastikan folder api/ sudah ter-deploy di Vercel dan GEMINI_API_KEY sudah ditambahkan di Vercel Environment Variables."
            );
          }
          throw new Error("Respons dari server AI Barista tidak valid.");
        }
      }

      if (!response.ok) {
        throw new Error(data.error || `Gagal menghubungi AI Barista (HTTP ${response.status}).`);
      }

      const recIds: string[] = Array.isArray(data.recommendedProductIds)
        ? data.recommendedProductIds
        : [];

      const assistantMsg: ChatMessage = {
        id: `local-a-${Date.now()}`,
        role: "assistant",
        content: data.reply || "Terima kasih telah berkonsultasi dengan Barista Alex.",
        recommendedProductIds: recIds,
        brewRecipe: data.brewRecipe || null,
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : [],
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (canSync && firebaseUser) {
        saveAiChatMessage(firebaseUser.uid, "assistant", assistantMsg.content, recIds).catch(
          () => {}
        );
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat menghubungi AI Barista. Silakan coba lagi.";
      setErrorMsg(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClearChat = async () => {
    const idsToDelete = messages.map((m) => m.id).filter((id) => !id.startsWith("local-"));
    setMessages([]);
    setErrorMsg(null);
    if (firebaseUser && firebaseUser.emailVerified && idsToDelete.length > 0) {
      await clearAiChatHistory(firebaseUser.uid, idsToDelete).catch(() => {});
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Editorial Header Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-stone-900 border border-stone-800">
        <img
          src={pouroverV60Img}
          alt="Proses seduh manual pour over CoffeeVerse"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative bg-gradient-to-r from-stone-950/90 via-stone-950/75 to-stone-950/35 px-6 sm:px-10 py-10 sm:py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400">
            Konsultasi Rasa Personal
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
            AI Master Barista Alex
          </h1>
          <p className="mt-3 text-sm text-stone-300 max-w-xl leading-relaxed">
            Terhubung langsung dengan katalog menu, promo aktif, lokasi outlet, dan panduan seduh
            CoffeeVerse untuk meracik rekomendasi yang tepat bagi selera Anda.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Preference Form */}
        <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Coffee className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Profil Selera Anda
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-medium text-stone-700 dark:text-stone-300 block">
                Jenis Sajian
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["Espresso & Latte", "Manual Brew V60", "Cold Brew", "Biji Kopi"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCoffeeType(t)}
                    className={`px-3 py-2 rounded-lg border text-left font-medium transition-colors ${
                      coffeeType === t
                        ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                        : "bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-medium text-stone-700 dark:text-stone-300 block">
                  Roast Level
                </label>
                <select
                  value={roastLevel}
                  onChange={(e) => setRoastLevel(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg px-3 py-2 font-medium text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
                >
                  <option value="Light">Light Roast</option>
                  <option value="Medium">Medium Roast</option>
                  <option value="Medium Dark">Medium Dark</option>
                  <option value="Dark">Dark Roast</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="font-medium text-stone-700 dark:text-stone-300 block">
                  Waktu Minum
                </label>
                <select
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg px-3 py-2 font-medium text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
                >
                  <option value="Pagi Hari">Pagi Hari</option>
                  <option value="Siang Hari">Siang Hari</option>
                  <option value="Sore Santai">Sore Santai</option>
                  <option value="Malam Hari">Malam Hari</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-medium text-stone-700 dark:text-stone-300 block">
                Gaya Seduhan
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLikesMilk(true)}
                  className={`px-3 py-2 rounded-lg border font-medium transition-colors ${
                    likesMilk
                      ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                      : "bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800"
                  }`}
                >
                  Dengan Susu
                </button>
                <button
                  type="button"
                  onClick={() => setLikesMilk(false)}
                  className={`px-3 py-2 rounded-lg border font-medium transition-colors ${
                    !likesMilk
                      ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                      : "bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800"
                  }`}
                >
                  Kopi Hitam
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-medium text-stone-700 dark:text-stone-300 block">
                Flavor Notes Pilihan
              </label>
              <div className="flex flex-wrap gap-1.5">
                {availableFlavorNotes.map((note) => {
                  const active = flavorNotes.includes(note);
                  return (
                    <button
                      key={note}
                      type="button"
                      onClick={() => toggleFlavorNote(note)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                        active
                          ? "bg-amber-600 text-white border-amber-600"
                          : "bg-stone-50 dark:bg-stone-950 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:border-stone-400"
                      }`}
                    >
                      {note}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-medium text-stone-700 dark:text-stone-300 block">
                Tingkat Keasaman (Acidity)
              </label>
              <select
                value={acidity}
                onChange={(e) => setAcidity(e.target.value)}
                className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg px-3 py-2 font-medium text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
              >
                <option value="Low">Rendah (Lembut di lambung)</option>
                <option value="Medium">Sedang (Seimbang)</option>
                <option value="High Bright">Tinggi (Fruity & Cerah)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => handleSend("quiz")}
              disabled={isGenerating}
              className="w-full bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Meracik Rekomendasi...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Dapatkan Rekomendasi</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Right Conversation Panel */}
        <section className="lg:col-span-8 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl flex flex-col min-h-[540px]">
          <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Meja Konsultasi Barista Alex
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                {firebaseUser && firebaseUser.emailVerified
                  ? "Riwayat konsultasi tersimpan otomatis di akun Anda."
                  : "Masuk dengan Google untuk menyimpan riwayat konsultasi Anda."}
              </p>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="text-xs text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Bersihkan
              </button>
            )}
          </div>

          <div className="flex-1 p-6 space-y-6 overflow-y-auto max-h-[640px]">
            {messages.length === 0 ? (
              <div className="py-12 space-y-6">
                <div className="text-center space-y-2 max-w-md mx-auto">
                  <Coffee className="w-9 h-9 mx-auto text-amber-600/70" strokeWidth={1.5} />
                  <h3 className="font-display text-xl text-stone-900 dark:text-stone-100">
                    Ada yang ingin Anda seduh hari ini?
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    Pilih profil selera di sisi kiri atau tanyakan langsung tentang biji kopi,
                    metode seduh, lokasi outlet, maupun voucher promo aktif.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl mx-auto">
                  {DEFAULT_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend("custom", q)}
                      className="text-left p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/60 hover:border-amber-600/60 text-xs text-stone-700 dark:text-stone-300 leading-snug transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const matchedProducts = (msg.recommendedProductIds || [])
                  .map((id) => productMap.get(id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p));

                return (
                  <div
                    key={msg.id}
                    className={`space-y-4 ${msg.role === "user" ? "flex justify-end" : ""}`}
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[82%] bg-stone-900 dark:bg-amber-500 text-stone-50 dark:text-stone-950 rounded-2xl rounded-tr-sm px-4 py-3 text-xs sm:text-sm leading-relaxed">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="space-y-4 max-w-[96%]">
                        <div className="bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl rounded-tl-sm px-5 py-4 text-xs sm:text-sm text-stone-800 dark:text-stone-200 leading-relaxed whitespace-pre-line">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                            Barista Alex
                          </p>
                          {msg.content}
                        </div>

                        {msg.brewRecipe && (
                          <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-4 bg-white dark:bg-stone-900 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100 dark:border-stone-800">
                              <h4 className="font-display text-sm font-semibold text-stone-900 dark:text-stone-100">
                                Panduan Seduh: {msg.brewRecipe.method}
                              </h4>
                              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono tabular-nums text-stone-600 dark:text-stone-400">
                                <span className="flex items-center gap-1">
                                  <Scale className="w-3.5 h-3.5 text-amber-600" />
                                  {msg.brewRecipe.ratio}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                                  {msg.brewRecipe.temperature}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Sliders className="w-3.5 h-3.5 text-amber-600" />
                                  {msg.brewRecipe.grindSize}
                                </span>
                              </div>
                            </div>
                            <ol className="list-decimal list-inside space-y-1 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                              {msg.brewRecipe.steps.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {matchedProducts.length > 0 && (
                          <div className="space-y-2.5">
                            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                              Rekomendasi dari Katalog
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {matchedProducts.slice(0, 4).map((p) => (
                                <ProductCard key={p.id} product={p} />
                              ))}
                            </div>
                          </div>
                        )}

                        {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {msg.followUpSuggestions.map((s) => (
                              <button
                                key={s}
                                type="button"
                                disabled={isGenerating}
                                onClick={() => handleSend("custom", s)}
                                className="text-[11px] px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-amber-600 hover:text-amber-700 dark:hover:text-amber-400 transition-colors text-left"
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {isGenerating && (
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-600" />
                <span>Barista Alex sedang menyiapkan rekomendasi...</span>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-800 dark:text-rose-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend("custom");
            }}
            className="p-4 border-t border-stone-200 dark:border-stone-800 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Tanya Barista Alex tentang rasa, seduhan, lokasi, atau promo..."
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              className="flex-1 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-600"
            />
            <button
              type="submit"
              disabled={isGenerating || !promptInput.trim()}
              className="bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 disabled:opacity-50 text-white dark:text-stone-950 font-semibold px-4 py-2.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kirim</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
