import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Send,
  Coffee,
  Trash2,
  Thermometer,
  Scale,
  Sliders,
  AlertCircle,
  Copy,
  Check,
  RotateCcw,
  Square,
  SlidersHorizontal,
  X,
  WifiOff,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useApp } from "../../context/AppContext";
import {
  clearAiChatHistory,
  saveAiChatMessage,
  subscribeAiChatHistory,
} from "../../services/firestoreService";
import { MarkdownMessage } from "./MarkdownMessage";
import { QuickReplyBar } from "./QuickReplyBar";
import { RecommendedProductStrip } from "./RecommendedProductStrip";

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
  createdAt?: string;
  recommendedProductIds?: string[];
  brewRecipe?: BrewRecipe | null;
  followUpSuggestions?: string[];
  responseTimeMs?: number;
  isStreaming?: boolean;
}

const LOCAL_CHAT_KEY = "coffeeverse_ai_barista_chat_v2";
const MAX_DISPLAY_MESSAGES = 60;
const REQUEST_TIMEOUT_MS = 28000;

const GREETING_QUICK_REPLIES = [
  "Rekomendasikan kopi untukku",
  "Lihat menu populer",
  "Aku suka kopi manis",
  "Aku ingin kopi yang strong",
];

const CONTEXT_QUICK_REPLIES = [
  "Rekomendasi kopi",
  "Menu terlaris",
  "Kopi paling creamy",
  "Minuman non-kopi",
  "Kopi rendah gula",
  "Cara pemesanan",
  "Promo hari ini",
  "Bantu pilih kopi",
];

function formatMessageTime(iso?: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function loadLocalChat(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(LOCAL_CHAT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m) => m && typeof m.id === "string" && (m.role === "user" || m.role === "assistant"))
      .slice(-MAX_DISPLAY_MESSAGES)
      .map((m) => ({ ...m, isStreaming: false }));
  } catch {
    return [];
  }
}

function saveLocalChat(items: ChatMessage[]) {
  try {
    const compact = items.slice(-MAX_DISPLAY_MESSAGES).map(({ isStreaming: _s, ...rest }) => rest);
    localStorage.setItem(LOCAL_CHAT_KEY, JSON.stringify(compact));
  } catch {
    // Ignore storage quota warnings
  }
}

export const AiBaristaView: React.FC = () => {
  const {
    products,
    cmsStores,
    coupons,
    cmsBlogs,
    cmsFaqs,
    firebaseUser,
    formatPrice,
    setSelectedProductId,
    setCurrentView,
  } = useApp();

  // Conversation state (hydrated immediately from localStorage so refresh preserves chat!)
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadLocalChat());
  const [promptInput, setPromptInput] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [showProfilePanel, setShowProfilePanel] = useState<boolean>(false);

  // Taste Profile Drawer state ("Bantu Pilih Kopi")
  const [coffeeType, setCoffeeType] = useState<string>("Espresso & Latte");
  const [roastLevel, setRoastLevel] = useState<string>("Medium");
  const [likesMilk, setLikesMilk] = useState<boolean>(true);
  const [flavorNotes, setFlavorNotes] = useState<string[]>(["Chocolate", "Caramel"]);
  const [acidity, setAcidity] = useState<string>("Low");
  const [timeOfDay, setTimeOfDay] = useState<string>("Pagi Hari");

  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef<boolean>(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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

  // Track network connectivity
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // Persist guest/active chat to localStorage (skip mid-stream churn)
  useEffect(() => {
    if (!isGenerating) {
      saveLocalChat(messages);
    }
  }, [messages, isGenerating]);

  // Sync saved chat history from Firestore for verified signed-in users
  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const unsubscribe = subscribeAiChatHistory(firebaseUser.uid, (records) => {
      if (records.length === 0) return;
      setMessages((prev) => {
        const localExtras = new Map<string, ChatMessage>(prev.map((m) => [m.id, m]));
        return records.slice(-MAX_DISPLAY_MESSAGES).map((r) => {
          const existing = localExtras.get(r.id);
          return {
            id: r.id,
            role: r.role,
            content: r.content,
            createdAt: r.createdAt || existing?.createdAt,
            recommendedProductIds: r.recommendedIds || existing?.recommendedProductIds || [],
            brewRecipe: existing?.brewRecipe || null,
            followUpSuggestions: existing?.followUpSuggestions || [],
            responseTimeMs: existing?.responseTimeMs,
          };
        });
      });
    });
    return () => unsubscribe();
  }, [firebaseUser]);

  // Smooth auto-scroll on new messages / streaming chunks
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: isGenerating ? "auto" : "smooth", block: "end" });
  }, [messages, isGenerating]);

  // Auto-resize textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [promptInput]);

  // Cancel any in-flight request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Memoized in-stock catalog map & cached request payload (recomputed ONLY when catalog changes!)
  const availableProducts = useMemo(
    () => products.filter((p) => p.isActive !== false && p.stock > 0),
    [products]
  );

  const productMap = useMemo(
    () => new Map(availableProducts.map((p) => [p.id, p])),
    [availableProducts]
  );

  const cachedContextPayload = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      catalog: availableProducts.slice(0, 32).map((p) => ({
        id: p.id,
        name: p.name,
        category: p.categorySlug,
        price: p.price,
        discountPrice: p.discountPrice,
        stock: p.stock,
        isActive: p.isActive,
        isBestSeller: p.isBestSeller,
        rating: p.rating,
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
          phone: s.phone,
          whatsapp: s.whatsapp,
          isDriveThru: s.isDriveThru,
          hasSeating: s.hasSeating,
        })),
      coupons: coupons
        .filter((c) => c.isActive && (!c.expirationDate || c.expirationDate >= today))
        .slice(0, 8)
        .map((c) => ({
          code: c.code,
          description: c.description,
          type: c.type,
          value: c.value,
          minPurchase: c.minPurchase,
          expirationDate: c.expirationDate,
        })),
      guides: cmsBlogs.slice(0, 6).map((b) => ({
        title: b.title,
        category: b.category,
        summary: b.summary,
      })),
      faqs: cmsFaqs
        .filter((f) => f.status === "Published")
        .slice(0, 6)
        .map((f) => ({
          category: f.category,
          question: f.question,
          answer: f.answer,
        })),
    };
  }, [availableProducts, cmsStores, coupons, cmsBlogs, cmsFaqs]);

  // Filter contextual quick replies: prefer latest AI dynamic follow-ups, hide already-asked questions
  const activeQuickReplies = useMemo(() => {
    const asked = new Set(
      messages.filter((m) => m.role === "user").map((m) => m.content.trim().toLowerCase())
    );
    const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant" && !m.isStreaming);
    const dynamic = (lastAssistant?.followUpSuggestions || []).filter(
      (s) => !asked.has(s.trim().toLowerCase())
    );
    if (dynamic.length > 0) return dynamic;
    return CONTEXT_QUICK_REPLIES.filter((s) => !asked.has(s.trim().toLowerCase())).slice(0, 6);
  }, [messages]);

  const toggleFlavorNote = (note: string) => {
    setFlavorNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    );
  };

  const handleViewProductDetail = useCallback(
    (productId: string) => {
      setSelectedProductId(productId);
      setCurrentView("product-detail");
    },
    [setSelectedProductId, setCurrentView]
  );

  const handleCopyMessage = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard blocked silently
    }
  }, []);

  const handleStopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const sendMessage = useCallback(
    async (
      mode: "quiz" | "custom",
      explicitPrompt?: string,
      options?: { replaceLastAssistant?: boolean; historyOverride?: ChatMessage[] }
    ) => {
      // Strict guard against duplicate/rapid clicks
      if (inFlightRef.current) return;

      if (!isOnline) {
        setErrorMsg("Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.");
        return;
      }

      const queryText =
        mode === "custom"
          ? (explicitPrompt ?? promptInput).trim()
          : `${coffeeType} · ${roastLevel} · ${likesMilk ? "Dengan Susu" : "Hitam"} · Notes: ${
              flavorNotes.join(", ") || "Seimbang"
            } · Keasaman ${acidity} · ${timeOfDay}`;

      if (mode === "custom" && !queryText) return;

      inFlightRef.current = true;
      setErrorMsg(null);
      setLastFailedPrompt(null);
      setIsGenerating(true);
      setConfirmClear(false);

      const nowIso = new Date().toISOString();
      const assistantId = `local-a-${Date.now()}`;

      let conversationBase: ChatMessage[] = options?.historyOverride ?? messages;
      if (!options?.replaceLastAssistant) {
        const userMsg: ChatMessage = {
          id: `local-u-${Date.now()}`,
          role: "user",
          content: queryText,
          createdAt: nowIso,
        };
        conversationBase = [...conversationBase, userMsg].slice(-MAX_DISPLAY_MESSAGES);
        if (mode === "custom" && explicitPrompt === undefined) {
          setPromptInput("");
        }
        if (firebaseUser && firebaseUser.emailVerified) {
          saveAiChatMessage(firebaseUser.uid, "user", queryText).catch(() => {});
        }
      }

      const placeholderAssistant: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
        isStreaming: true,
      };

      setMessages([...conversationBase, placeholderAssistant].slice(-MAX_DISPLAY_MESSAGES));

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const timeoutId = window.setTimeout(() => controller.abort("timeout"), REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch("/api/ai-barista", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream, application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            mode,
            stream: true,
            prompt: mode === "custom" ? queryText : undefined,
            preferences: {
              type: coffeeType,
              roast: roastLevel,
              milk: likesMilk,
              flavorNotes,
              acidity,
              timeOfDay,
            },
            history: conversationBase.slice(-8).map((m) => ({
              role: m.role,
              content: m.content,
            })),
            ...cachedContextPayload,
          }),
        });

        const contentType = response.headers.get("content-type") || "";

        // Path 1: Fast SSE Streaming
        if (response.ok && contentType.includes("text/event-stream") && response.body) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let buffer = "";
          let accumulated = "";
          let finalPayload: {
            reply?: string;
            recommendedProductIds?: string[];
            brewRecipe?: BrewRecipe | null;
            followUpSuggestions?: string[];
            responseTimeMs?: number;
          } | null = null;

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const events = buffer.split("\n\n");
            buffer = events.pop() || "";

            for (const rawEvent of events) {
              const lines = rawEvent.split("\n");
              let eventName = "message";
              let dataStr = "";
              for (const line of lines) {
                if (line.startsWith("event:")) eventName = line.slice(6).trim();
                else if (line.startsWith("data:")) dataStr += line.slice(5).trim();
              }
              if (!dataStr) continue;

              let parsed: Record<string, unknown> = {};
              try {
                parsed = JSON.parse(dataStr);
              } catch {
                continue;
              }

              if (eventName === "delta" && typeof parsed.text === "string") {
                accumulated += parsed.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: accumulated, isStreaming: true } : m
                  )
                );
              } else if (eventName === "done") {
                finalPayload = parsed as typeof finalPayload;
              } else if (eventName === "error") {
                throw new Error(
                  String(parsed.error || "Terjadi kendala saat menerima respons AI Barista.")
                );
              }
            }
          }

          const finalReply = (finalPayload?.reply || accumulated).trim();
          const recIds = Array.isArray(finalPayload?.recommendedProductIds)
            ? finalPayload.recommendedProductIds.filter((id) => productMap.has(id))
            : [];
          const followUps = Array.isArray(finalPayload?.followUpSuggestions)
            ? finalPayload.followUpSuggestions
            : [];

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: finalReply || "Silakan coba ulangi pertanyaan Anda.",
                    recommendedProductIds: recIds,
                    brewRecipe: finalPayload?.brewRecipe || null,
                    followUpSuggestions: followUps,
                    responseTimeMs: finalPayload?.responseTimeMs,
                    isStreaming: false,
                  }
                : m
            )
          );

          if (firebaseUser && firebaseUser.emailVerified && finalReply) {
            saveAiChatMessage(firebaseUser.uid, "assistant", finalReply, recIds).catch(() => {});
          }
        } else {
          // Path 2: JSON fallback (for non-streaming proxies / error payloads)
          const rawBody = await response.text();
          let data: {
            error?: string;
            reply?: string;
            recommendedProductIds?: string[];
            brewRecipe?: BrewRecipe | null;
            followUpSuggestions?: string[];
            responseTimeMs?: number;
          } = {};

          if (rawBody) {
            try {
              data = JSON.parse(rawBody);
            } catch {
              const trimmed = rawBody.trim();
              if (trimmed.includes("FUNCTION_INVOCATION_FAILED")) {
                throw new Error(
                  "Layanan AI Barista sedang bermasalah di server. Silakan coba lagi atau periksa konfigurasi GEMINI_API_KEY."
                );
              }
              throw new Error(
                "Endpoint /api/ai-barista belum merespons JSON yang valid. Pastikan server API aktif dan GEMINI_API_KEY sudah diatur."
              );
            }
          }

          if (!response.ok) {
            throw new Error(
              data.error || `Gagal menghubungi AI Barista (HTTP ${response.status}).`
            );
          }

          const recIds = Array.isArray(data.recommendedProductIds)
            ? data.recommendedProductIds.filter((id) => productMap.has(id))
            : [];
          const replyText = data.reply || "Terima kasih telah berkonsultasi dengan AI Barista.";

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: replyText,
                    recommendedProductIds: recIds,
                    brewRecipe: data.brewRecipe || null,
                    followUpSuggestions: Array.isArray(data.followUpSuggestions)
                      ? data.followUpSuggestions
                      : [],
                    responseTimeMs: data.responseTimeMs,
                    isStreaming: false,
                  }
                : m
            )
          );

          if (firebaseUser && firebaseUser.emailVerified) {
            saveAiChatMessage(firebaseUser.uid, "assistant", replyText, recIds).catch(() => {});
          }
        }
      } catch (err: unknown) {
        if (controller.signal.aborted) {
          if (controller.signal.reason === "timeout") {
            setErrorMsg("Waktu tunggu habis. Koneksi lambat—silakan coba kirim ulang pertanyaan Anda.");
            setLastFailedPrompt(queryText);
          }
          setMessages((prev) =>
            prev
              .map((m) =>
                m.id === assistantId
                  ? { ...m, isStreaming: false, content: m.content || "" }
                  : m
              )
              .filter((m) => m.id !== assistantId || m.content.trim().length > 0)
          );
        } else {
          const message =
            err instanceof Error
              ? err.message
              : "Terjadi kendala saat menghubungi AI Barista. Silakan coba lagi.";
          setErrorMsg(message);
          setLastFailedPrompt(queryText);
          setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        }
      } finally {
        window.clearTimeout(timeoutId);
        abortControllerRef.current = null;
        inFlightRef.current = false;
        setIsGenerating(false);
      }
    },
    [
      isOnline,
      promptInput,
      coffeeType,
      roastLevel,
      likesMilk,
      flavorNotes,
      acidity,
      timeOfDay,
      messages,
      firebaseUser,
      cachedContextPayload,
      productMap,
    ]
  );

  const handleRegenerate = useCallback(() => {
    if (isGenerating || messages.length === 0) return;
    const lastUserIdx = [...messages].map((m) => m.role).lastIndexOf("user");
    if (lastUserIdx < 0) return;
    const lastUserMsg = messages[lastUserIdx];
    const trimmedHistory = messages.slice(0, lastUserIdx + 1);
    sendMessage("custom", lastUserMsg.content, {
      replaceLastAssistant: true,
      historyOverride: trimmedHistory,
    });
  }, [isGenerating, messages, sendMessage]);

  const handleClearChat = useCallback(async () => {
    const idsToDelete = messages.map((m) => m.id).filter((id) => !id.startsWith("local-"));
    setMessages([]);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setConfirmClear(false);
    try {
      localStorage.removeItem(LOCAL_CHAT_KEY);
    } catch {
      // ignore
    }
    if (firebaseUser && firebaseUser.emailVerified && idsToDelete.length > 0) {
      await clearAiChatHistory(firebaseUser.uid, idsToDelete).catch(() => {});
    }
  }, [messages, firebaseUser]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage("custom");
    }
  };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm flex flex-col overflow-hidden min-h-[calc(100vh-11rem)] max-h-[calc(100vh-6.5rem)]">
        {/* Clean Modern Coffee Shop Header */}
        <header className="px-4 sm:px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-[#FAF9F6] dark:bg-stone-950/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-stone-900 dark:bg-amber-500 text-amber-400 dark:text-stone-950 flex items-center justify-center shrink-0">
              <Coffee className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-semibold text-stone-900 dark:text-white tracking-tight truncate">
                Coffee Verse AI Barista
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                <span>Your Personal Coffee Assistant</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isOnline ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  {isOnline ? "Online · Ready to Assist" : "Offline"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowProfilePanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                showProfilePanel
                  ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                  : "border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-amber-600"
              }`}
              title="Sesuaikan profil selera"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bantu Pilih</span>
            </button>

            {messages.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="p-2 rounded-lg text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                title="Bersihkan percakapan"
                aria-label="Bersihkan percakapan"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                >
                  Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Collapsible Taste Profile Helper ("Bantu Pilih Kopi") */}
        <AnimatePresence>
          {showProfilePanel && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/80 shrink-0"
            >
              <div className="p-4 sm:p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-stone-900 dark:text-stone-100">
                    Profil Selera Kopi Anda
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowProfilePanel(false)}
                    className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                    aria-label="Tutup panel profil selera"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400 block">
                      Jenis Sajian
                    </label>
                    <select
                      value={coffeeType}
                      onChange={(e) => setCoffeeType(e.target.value)}
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
                    >
                      <option value="Espresso & Latte">Espresso & Latte</option>
                      <option value="Manual Brew V60">Manual Brew V60</option>
                      <option value="Cold Brew">Cold Brew</option>
                      <option value="Non-Kopi & Matcha">Non-Kopi & Matcha</option>
                      <option value="Biji Kopi">Biji Kopi</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400 block">
                      Roast / Kekuatan
                    </label>
                    <select
                      value={roastLevel}
                      onChange={(e) => setRoastLevel(e.target.value)}
                      className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
                    >
                      <option value="Light">Light Roast (Ringan)</option>
                      <option value="Medium">Medium Roast (Seimbang)</option>
                      <option value="Medium Dark">Medium Dark (Bold)</option>
                      <option value="Dark">Dark Roast (Strong)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400 block">
                      Waktu Minum & Keasaman
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={timeOfDay}
                        onChange={(e) => setTimeOfDay(e.target.value)}
                        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-2 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
                      >
                        <option value="Pagi Hari">Pagi</option>
                        <option value="Siang Hari">Siang</option>
                        <option value="Sore Santai">Sore</option>
                        <option value="Malam Hari">Malam</option>
                      </select>
                      <select
                        value={acidity}
                        onChange={(e) => setAcidity(e.target.value)}
                        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-2 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-600"
                      >
                        <option value="Low">Low Acid</option>
                        <option value="Medium">Balanced</option>
                        <option value="High Bright">Fruity</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLikesMilk(true)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                        likesMilk
                          ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                          : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700"
                      }`}
                    >
                      Dengan Susu
                    </button>
                    <button
                      type="button"
                      onClick={() => setLikesMilk(false)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                        !likesMilk
                          ? "bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 border-stone-900 dark:border-amber-500"
                          : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700"
                      }`}
                    >
                      Hitam
                    </button>
                    <span className="h-4 w-px bg-stone-200 dark:bg-stone-700 mx-0.5" />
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
                              : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700"
                          }`}
                        >
                          {note}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => {
                      setShowProfilePanel(false);
                      sendMessage("quiz");
                    }}
                    className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    Cari Rekomendasi
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Offline Notice */}
        {!isOnline && (
          <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2 shrink-0">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Koneksi internet terputus. Sambungkan kembali untuk mengobrol dengan AI Barista.</span>
          </div>
        )}

        {/* Chat Message Area */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5"
        >
          {messages.length === 0 ? (
            /* Smart Greeting (shown ONLY when starting a new conversation) */
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="py-10 sm:py-16 flex flex-col items-center text-center max-w-xl mx-auto space-y-6"
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                <Coffee className="w-7 h-7" strokeWidth={1.75} />
              </div>

              <div className="space-y-2.5">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-white tracking-tight">
                  Hello, Coffee Lover!
                </h2>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  Selamat datang di Coffee Verse! Aku AI Barista kamu. Mau mencari kopi favorit atau
                  butuh rekomendasi minuman hari ini?
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {GREETING_QUICK_REPLIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => sendMessage("custom", q)}
                    className="px-4 py-2 rounded-full border border-stone-200 dark:border-stone-700 bg-[#FAF9F6] dark:bg-stone-950 hover:border-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-xs font-medium text-stone-800 dark:text-stone-200 hover:text-amber-800 dark:hover:text-amber-300 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            messages.map((msg) => {
              const matchedProducts = (msg.recommendedProductIds || [])
                .map((id) => productMap.get(id))
                .filter((p): p is NonNullable<typeof p> => Boolean(p));
              const isLastAssistant = msg.id === lastAssistantId;
              const timeText = formatMessageTime(msg.createdAt);

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className={`flex gap-3 ${
                    msg.role === "user" ? "justify-end" : "justify-start items-start"
                  }`}
                >
                  {/* AI Barista Avatar */}
                  {msg.role === "assistant" && (
                    <div
                      className="w-8 h-8 rounded-full bg-stone-900 dark:bg-amber-500 text-amber-400 dark:text-stone-950 flex items-center justify-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <Coffee className="w-4 h-4" strokeWidth={2} />
                    </div>
                  )}

                  {msg.role === "user" ? (
                    <div className="max-w-[82%] sm:max-w-[70%] space-y-1 flex flex-col items-end">
                      <div className="inline-block bg-stone-900 dark:bg-amber-500 text-stone-50 dark:text-stone-950 rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {msg.content}
                      </div>
                      {timeText && (
                        <span className="text-[10px] font-mono tabular-nums text-stone-400 pr-1">
                          {timeText}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="min-w-0 max-w-[88%] sm:max-w-[82%] space-y-3">
                      <div className="inline-block max-w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl rounded-tl-sm px-4 py-3">
                        {msg.isStreaming && !msg.content ? (
                          <div className="flex items-center gap-1.5 py-1" aria-label="AI Barista sedang mengetik">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                            <span className="w-2 h-2 rounded-full bg-amber-500/70 animate-pulse [animation-delay:150ms]" />
                            <span className="w-2 h-2 rounded-full bg-amber-500/40 animate-pulse [animation-delay:300ms]" />
                            <span className="text-xs text-stone-500 dark:text-stone-400 ml-1">
                              Mengetik...
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <MarkdownMessage content={msg.content} />
                            {msg.isStreaming && (
                              <span
                                className="inline-block w-1.5 h-4 align-middle bg-amber-500 animate-pulse rounded-sm"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Brew Recipe Card (when relevant) */}
                      {!msg.isStreaming && msg.brewRecipe && (
                        <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-4 bg-white dark:bg-stone-900 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100 dark:border-stone-800">
                            <h4 className="font-display text-sm font-semibold text-stone-900 dark:text-stone-100">
                              Panduan Seduh: {msg.brewRecipe.method}
                            </h4>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono tabular-nums text-stone-600 dark:text-stone-400">
                              <span className="inline-flex items-center gap-1">
                                <Scale className="w-3.5 h-3.5 text-amber-600" />
                                {msg.brewRecipe.ratio}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                                {msg.brewRecipe.temperature}
                              </span>
                              <span className="inline-flex items-center gap-1">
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

                      {/* Live Recommended Coffee Verse Products */}
                      {!msg.isStreaming && matchedProducts.length > 0 && (
                        <RecommendedProductStrip
                          products={matchedProducts}
                          formatPrice={formatPrice}
                          onViewDetail={handleViewProductDetail}
                        />
                      )}

                      {/* Bubble Meta & Action Controls */}
                      {!msg.isStreaming && msg.content && (
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-stone-500 dark:text-stone-400 pl-1">
                          {timeText && <span className="font-mono tabular-nums">{timeText}</span>}
                          {typeof msg.responseTimeMs === "number" && (
                            <span className="font-mono tabular-nums">
                              {(msg.responseTimeMs / 1000).toFixed(1)}s
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-emerald-600 dark:text-emerald-400">Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>

                          {isLastAssistant && (
                            <button
                              type="button"
                              disabled={isGenerating}
                              onClick={handleRegenerate}
                              className="inline-flex items-center gap-1 hover:text-amber-700 dark:hover:text-amber-400 transition-colors disabled:opacity-50"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Ulangi</span>
                            </button>
                          )}
                        </div>
                      )}

                      {/* Dynamic Follow-Up Quick Reply Bubbles attached to latest response */}
                      {!msg.isStreaming &&
                        isLastAssistant &&
                        msg.followUpSuggestions &&
                        msg.followUpSuggestions.length > 0 && (
                          <div className="pt-1">
                            <QuickReplyBar
                              compact
                              items={msg.followUpSuggestions}
                              disabled={isGenerating}
                              onSelect={(q) => sendMessage("custom", q)}
                            />
                          </div>
                        )}
                    </div>
                  )}
                </motion.div>
              );
            })
          )}

          {/* Friendly Error Alert with Retry */}
          {errorMsg && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-800 dark:text-rose-200">
              <div className="flex items-start gap-2 min-w-0 flex-1">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{errorMsg}</span>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => sendMessage("custom", lastFailedPrompt)}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                >
                  <RotateCcw className="w-3 h-3" />
                  Coba Lagi
                </button>
              )}
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Sticky Footer: Contextual Quick Replies + Modern Chat Input */}
        <footer className="border-t border-stone-200 dark:border-stone-800 bg-[#FAF9F6] dark:bg-stone-950/60 px-3 sm:px-6 pt-3 pb-3.5 space-y-2.5 shrink-0">
          {messages.length > 0 && !isGenerating && activeQuickReplies.length > 0 && (
            <QuickReplyBar
              compact
              items={activeQuickReplies}
              disabled={isGenerating}
              onSelect={(q) => sendMessage("custom", q)}
            />
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage("custom");
            }}
            className="flex items-end gap-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-2xl px-3 py-2 focus-within:border-amber-600 dark:focus-within:border-amber-500 transition-colors"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Tanyakan sesuatu tentang kopi..."
              className="flex-1 bg-transparent text-sm text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none resize-none max-h-[132px] py-1.5 leading-snug"
            />

            {isGenerating ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                className="shrink-0 w-9 h-9 rounded-xl bg-stone-200 dark:bg-stone-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-stone-800 dark:text-stone-200 hover:text-rose-600 flex items-center justify-center transition-colors"
                title="Hentikan respons"
                aria-label="Hentikan respons"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!promptInput.trim() || !isOnline}
                className="shrink-0 w-9 h-9 rounded-xl bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-stone-950 flex items-center justify-center transition-colors"
                title="Kirim pesan"
                aria-label="Kirim pesan"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>

          <p className="text-[10px] text-center text-stone-400">
            Tekan Enter untuk mengirim · Shift + Enter untuk baris baru
            {firebaseUser && firebaseUser.emailVerified ? " · Tersimpan otomatis di akun" : ""}
          </p>
        </footer>
      </div>
    </div>
  );
};
