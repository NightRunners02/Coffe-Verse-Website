import { GoogleGenAI } from "@google/genai";

export interface CatalogItemContext {
  id: string;
  name: string;
  category?: string;
  price?: number;
  discountPrice?: number;
  stock?: number;
  isActive?: boolean;
  isBestSeller?: boolean;
  rating?: number;
  origin?: string;
  roastLevel?: string;
  tasteNotes?: string[];
  ingredients?: string[];
  description?: string;
}

export interface StoreContext {
  name: string;
  city?: string;
  address?: string;
  hours?: string;
  phone?: string;
  whatsapp?: string;
  isDriveThru?: boolean;
  hasSeating?: boolean;
}

export interface CouponContext {
  code: string;
  description?: string;
  type?: string;
  value?: number;
  minPurchase?: number;
  expirationDate?: string;
}

export interface GuideContext {
  title: string;
  category?: string;
  summary?: string;
}

export interface FaqContext {
  category?: string;
  question: string;
  answer: string;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AiBaristaRequestBody {
  prompt?: string;
  mode?: "quiz" | "custom";
  stream?: boolean;
  preferences?: {
    type?: string;
    roast?: string;
    milk?: boolean;
    sweetness?: string;
    flavorNotes?: string[];
    acidity?: string;
    timeOfDay?: string;
  };
  history?: ChatTurn[];
  catalog?: CatalogItemContext[];
  stores?: StoreContext[];
  coupons?: CouponContext[];
  guides?: GuideContext[];
  faqs?: FaqContext[];
}

export interface BrewRecipe {
  method: string;
  ratio: string;
  temperature: string;
  grindSize: string;
  steps: string[];
}

export interface ParsedMeta {
  recommendedProductIds: string[];
  followUpSuggestions: string[];
  brewRecipe: BrewRecipe | null;
}

interface VercelApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface VercelApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelApiResponse;
  json: (data: unknown) => void;
  write: (chunk: string) => boolean | void;
  flushHeaders?: () => void;
  end: (data?: string) => void;
}

const META_MARKER = "[[META]]";

function sanitizeRequestBody(rawBody: AiBaristaRequestBody | undefined) {
  const {
    prompt,
    preferences,
    mode,
    history = [],
    catalog = [],
    stores = [],
    coupons = [],
    guides = [],
    faqs = [],
  } = rawBody || {};

  // Strictly include ONLY active & available products so AI never recommends out-of-stock items
  const availableCatalog = (Array.isArray(catalog) ? catalog : [])
    .filter((p) => p && typeof p.id === "string" && typeof p.name === "string")
    .filter((p) => p.isActive !== false && (typeof p.stock !== "number" || p.stock > 0))
    .slice(0, 32);

  const catalogText = availableCatalog
    .map((p) => {
      const activePrice =
        p.discountPrice && p.discountPrice > 0 && (!p.price || p.discountPrice < p.price)
          ? `Rp ${p.discountPrice.toLocaleString("id-ID")} (promo dari Rp ${(p.price || 0).toLocaleString("id-ID")})`
          : `Rp ${(p.price || 0).toLocaleString("id-ID")}`;
      const tags = [
        p.isBestSeller ? "Best Seller" : "",
        p.rating ? `Rating ${p.rating.toFixed(1)}` : "",
        typeof p.stock === "number" ? `Stok ${p.stock}` : "",
      ]
        .filter(Boolean)
        .join(", ");
      const notes = (p.tasteNotes || []).slice(0, 5).join(", ");
      const desc = (p.description || "").replace(/\s+/g, " ").slice(0, 120);
      return `- [ID:${p.id}] ${p.name} | Kategori: ${p.category || "-"} | Harga: ${activePrice} | ${tags} | Origin: ${p.origin || "-"} | Roast: ${p.roastLevel || "-"} | Notes: ${notes || "-"}${desc ? ` | Info: ${desc}` : ""}`;
    })
    .join("\n");

  const storesText = (Array.isArray(stores) ? stores.slice(0, 8) : [])
    .map(
      (s) =>
        `- ${s.name} (${s.city || "-"}): ${s.address || "-"} | Jam: ${s.hours || "-"}${s.phone ? ` | Telp: ${s.phone}` : ""}${s.isDriveThru ? " | Drive-Thru" : ""}${s.hasSeating ? " | Dine-In" : ""}`
    )
    .join("\n");

  const couponsText = (Array.isArray(coupons) ? coupons.slice(0, 8) : [])
    .map(
      (c) =>
        `- Kode ${c.code}: ${c.description || ""}${c.minPurchase ? ` (min. Rp ${c.minPurchase.toLocaleString("id-ID")})` : ""}`
    )
    .join("\n");

  const guidesText = (Array.isArray(guides) ? guides.slice(0, 6) : [])
    .map((g) => `- ${g.title} (${g.category || "Panduan"}): ${(g.summary || "").slice(0, 120)}`)
    .join("\n");

  const faqsText = (Array.isArray(faqs) ? faqs.slice(0, 6) : [])
    .map((f) => `- Q: ${f.question} | A: ${f.answer.slice(0, 180)}`)
    .join("\n");

  const systemInstruction = `Kamu adalah **Coffee Verse AI Barista** ("Your Personal Coffee Assistant"), asisten virtual resmi dari Coffee Verse Specialty Roastery Indonesia.

ATURAN WAJIB:
1. Jawab cepat, hangat, ringkas, terstruktur (gunakan Markdown sederhana: **tebal**, poin singkat, paragraf pendek) dalam bahasa Indonesia yang natural. Jangan bertele-tele jika pertanyaannya sederhana.
2. AKURASI DATA MUTLAK: Hanya rekomendasikan produk yang ADA di daftar KATALOG TERSEDIA di bawah ini. Jangan pernah mengarang nama menu, harga, stok, komposisi, atau promo. Jika produk/informasi tidak ada di data, sampaikan dengan jujur.
3. Kemampuanmu mencakup:
   - Rekomendasi menu (selera manis, creamy, strong, dingin/panas, rendah gula, non-kopi, menu terlaris).
   - Detail produk (harga terbaru, asal biji, roast level, tasting notes, ukuran/opsi gula/es/susu/gilingan jika relevan).
   - Info Coffee Verse (jam operasional, lokasi, promo aktif, pembayaran QRIS/Transfer Bank/GoPay/ShopeePay/Kartu, pengiriman Instant 30-60 menit & Reguler 1-3 hari).
   - Edukasi kopi (Arabica vs Robusta, metode seduh V60/AeroPress/French Press/Espresso, tingkat roasting, rasa).
4. Setelah jawaban Markdown selesai, WAJIB tambahkan SATU baris terakhir persis berawalan ${META_MARKER} diikuti JSON satu baris valid (tanpa code block markdown, tanpa teks setelahnya):
${META_MARKER}{"recommendedProductIds":["id_produk"],"followUpSuggestions":["pertanyaan lanjutan 1","pertanyaan lanjutan 2","pertanyaan lanjutan 3"],"brewRecipe":null}
   - Isi \`recommendedProductIds\` (maks 3–4 ID) HANYA dengan ID yang persis ada di KATALOG TERSEDIA jika jawabanmu merekomendasikan menu/produk. Jika tidak relevan, isi [].
   - Isi \`followUpSuggestions\` dengan 3–4 pertanyaan lanjutan singkat (maks 5 kata per bubble) yang SANGAT KONTEKSTUAL terhadap jawabanmu (contoh: "Apa bedanya keduanya?", "Mana yang lebih manis?", "Ada yang lebih strong?", "Tampilkan menu").
   - Isi \`brewRecipe\` dengan objek {"method","ratio","temperature","grindSize","steps":["..."]} HANYA jika pengguna menanyakan resep/cara seduh manual atau biji kopi; selain itu isi null.

KATALOG TERSEDIA COFFEE VERSE:
${catalogText || "(Tidak ada data katalog tersedia)"}

LOKASI OUTLET AKTIF:
${storesText || "(Tidak tersedia)"}

PROMO / VOUCHER AKTIF:
${couponsText || "(Saat ini tidak ada promo aktif yang terlampir)"}

FAQ & LAYANAN:
${faqsText || "(Pembayaran: QRIS, Transfer Bank, GoPay, ShopeePay, Kartu. Pengiriman: Instant 30-60 menit, Reguler 1-3 hari.)"}

PANDUAN SEDUH:
${guidesText || "(Tidak tersedia)"}`;

  const recentHistory = (Array.isArray(history) ? history.slice(-8) : [])
    .filter((t) => t && typeof t.content === "string" && t.content.trim())
    .map((turn) => {
      const cleanContent = turn.content.slice(0, 600);
      return `${turn.role === "assistant" ? "AI Barista" : "Pengguna"}: ${cleanContent}`;
    })
    .join("\n");

  let userPrompt = (prompt || "").trim();
  if (mode === "quiz" && preferences) {
    userPrompt = `Rekomendasikan kopi dari katalog Coffee Verse berdasarkan profil berikut:
- Sajian: ${preferences.type || "Bebas"}
- Roast: ${preferences.roast || "Medium"}
- Susu: ${preferences.milk ? "Ya (creamy/berbasis susu)" : "Tidak (kopi hitam/filter)"}
- Flavor Notes: ${preferences.flavorNotes?.join(", ") || "Seimbang"}
- Keasaman: ${preferences.acidity || "Low"}
- Waktu Minum: ${preferences.timeOfDay || "Pagi Hari"}
Pilihkan 2-4 produk terbaik yang tersedia, jelaskan singkat alasan kecocokannya, dan sertakan resep seduh praktis jika sesuai.`;
  }

  return {
    availableCatalog,
    systemInstruction,
    recentHistory,
    userPrompt,
  };
}

function splitAndValidateMeta(
  fullRawText: string,
  validIds: Set<string>
): { reply: string; meta: ParsedMeta } {
  const markerIdx = fullRawText.indexOf(META_MARKER);
  const rawReply = (markerIdx >= 0 ? fullRawText.slice(0, markerIdx) : fullRawText).trim();
  const rawMeta = markerIdx >= 0 ? fullRawText.slice(markerIdx + META_MARKER.length).trim() : "";

  const fallbackMeta: ParsedMeta = {
    recommendedProductIds: [],
    followUpSuggestions: [],
    brewRecipe: null,
  };

  if (!rawMeta) {
    return { reply: rawReply, meta: fallbackMeta };
  }

  try {
    // Strip accidental markdown fences around JSON
    const cleanedJson = rawMeta
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```[\s\S]*$/, "")
      .trim();
    const parsed = JSON.parse(cleanedJson) as {
      recommendedProductIds?: unknown;
      followUpSuggestions?: unknown;
      brewRecipe?: BrewRecipe | null;
    };

    const recIds = Array.isArray(parsed.recommendedProductIds)
      ? parsed.recommendedProductIds
          .filter((id): id is string => typeof id === "string" && validIds.has(id))
          .slice(0, 4)
      : [];

    const suggestions = Array.isArray(parsed.followUpSuggestions)
      ? parsed.followUpSuggestions
          .filter((s): s is string => typeof s === "string" && s.trim().length > 0 && s.trim().length <= 60)
          .map((s) => s.trim())
          .slice(0, 4)
      : [];

    const validRecipe =
      parsed.brewRecipe &&
      typeof parsed.brewRecipe === "object" &&
      typeof parsed.brewRecipe.method === "string" &&
      Array.isArray(parsed.brewRecipe.steps) &&
      parsed.brewRecipe.steps.length > 0
        ? parsed.brewRecipe
        : null;

    return {
      reply: rawReply,
      meta: {
        recommendedProductIds: recIds,
        followUpSuggestions: suggestions,
        brewRecipe: validRecipe,
      },
    };
  } catch {
    return { reply: rawReply, meta: fallbackMeta };
  }
}

function getFriendlyError(error: unknown): { statusCode: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  const statusCode =
    errObj?.status && errObj.status >= 400 && errObj.status < 600 ? errObj.status : 500;
  if (statusCode === 429) {
    return {
      statusCode,
      message: "AI Barista sedang menerima banyak permintaan. Tunggu beberapa detik lalu coba lagi.",
    };
  }
  if (statusCode === 401 || statusCode === 403) {
    return {
      statusCode,
      message:
        "GEMINI_API_KEY ditolak atau tidak memiliki izin akses model. Periksa kembali key di Environment Variables.",
    };
  }
  return {
    statusCode,
    message: "Koneksi ke AI Barista sedang terkendala. Silakan coba kirim ulang pesan Anda.",
  };
}

function createGeminiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export async function processAiBaristaRequest(
  rawBody: AiBaristaRequestBody | undefined
): Promise<{ statusCode: number; payload: Record<string, unknown> }> {
  const startedAt = Date.now();
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      statusCode: 503,
      payload: {
        error:
          "GEMINI_API_KEY belum ditambahkan di Environment Variables server/Vercel. Silakan tambahkan GEMINI_API_KEY lalu redeploy.",
      },
    };
  }

  const { availableCatalog, systemInstruction, recentHistory, userPrompt } =
    sanitizeRequestBody(rawBody);

  if (!userPrompt) {
    return {
      statusCode: 400,
      payload: { error: "Pertanyaan tidak boleh kosong." },
    };
  }

  const fullInput = recentHistory
    ? `Riwayat Percakapan:\n${recentHistory}\n\nPertanyaan Terbaru:\n${userPrompt}`
    : userPrompt;

  try {
    const ai = createGeminiClient(apiKey);
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction: systemInstruction,
      input: fullInput,
      generation_config: {
        thinking_level: "minimal",
      },
      store: false,
    });

    const rawText = interaction.output_text || "";
    if (!rawText) {
      return {
        statusCode: 502,
        payload: { error: "AI Barista belum memberikan jawaban. Silakan coba lagi." },
      };
    }

    const validIds = new Set(availableCatalog.map((p) => p.id));
    const { reply, meta } = splitAndValidateMeta(rawText, validIds);

    return {
      statusCode: 200,
      payload: {
        reply: reply || "Maaf, silakan coba ulangi pertanyaan Anda.",
        recommendedProductIds: meta.recommendedProductIds,
        brewRecipe: meta.brewRecipe,
        followUpSuggestions: meta.followUpSuggestions,
        responseTimeMs: Date.now() - startedAt,
      },
    };
  } catch (error: unknown) {
    console.error("AI Barista error:", (error as Error)?.message || error);
    const friendly = getFriendlyError(error);
    return {
      statusCode: friendly.statusCode,
      payload: { error: friendly.message },
    };
  }
}

function writeSseEvent(res: VercelApiResponse, event: string, data: unknown) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function streamAiBaristaRequest(
  rawBody: AiBaristaRequestBody | undefined,
  res: VercelApiResponse
): Promise<void> {
  const startedAt = Date.now();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(503).json({
      error:
        "GEMINI_API_KEY belum ditambahkan di Environment Variables server/Vercel. Silakan tambahkan GEMINI_API_KEY lalu redeploy.",
    });
    return;
  }

  const { availableCatalog, systemInstruction, recentHistory, userPrompt } =
    sanitizeRequestBody(rawBody);

  if (!userPrompt) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(400).json({ error: "Pertanyaan tidak boleh kosong." });
    return;
  }

  const fullInput = recentHistory
    ? `Riwayat Percakapan:\n${recentHistory}\n\nPertanyaan Terbaru:\n${userPrompt}`
    : userPrompt;

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  try {
    const ai = createGeminiClient(apiKey);
    const stream = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction: systemInstruction,
      input: fullInput,
      generation_config: {
        thinking_level: "minimal",
      },
      stream: true,
      store: false,
    });

    let fullText = "";
    let emittedLength = 0;
    let markerReached = false;

    for await (const event of stream) {
      if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
        fullText += event.delta.text;

        if (!markerReached) {
          const markerPos = fullText.indexOf(META_MARKER);
          if (markerPos >= 0) {
            markerReached = true;
            const safeSlice = fullText.slice(emittedLength, markerPos);
            if (safeSlice) {
              writeSseEvent(res, "delta", { text: safeSlice });
              emittedLength = markerPos;
            }
          } else {
            // Keep a small tail buffer so a split "[[ME" token is never leaked to client
            const holdBack = Math.min(META_MARKER.length, fullText.length);
            let safeEnd = fullText.length;
            for (let i = 1; i < holdBack; i++) {
              if (META_MARKER.startsWith(fullText.slice(-i))) {
                safeEnd = fullText.length - i;
                break;
              }
            }
            if (safeEnd > emittedLength) {
              writeSseEvent(res, "delta", { text: fullText.slice(emittedLength, safeEnd) });
              emittedLength = safeEnd;
            }
          }
        }
      }
    }

    if (!markerReached && fullText.length > emittedLength) {
      writeSseEvent(res, "delta", { text: fullText.slice(emittedLength) });
    }

    const validIds = new Set(availableCatalog.map((p) => p.id));
    const { reply, meta } = splitAndValidateMeta(fullText, validIds);

    writeSseEvent(res, "done", {
      reply,
      recommendedProductIds: meta.recommendedProductIds,
      brewRecipe: meta.brewRecipe,
      followUpSuggestions: meta.followUpSuggestions,
      responseTimeMs: Date.now() - startedAt,
    });
    res.end();
  } catch (error: unknown) {
    console.error("AI Barista stream error:", (error as Error)?.message || error);
    const friendly = getFriendlyError(error);
    writeSseEvent(res, "error", { error: friendly.message, statusCode: friendly.statusCode });
    res.end();
  }
}

export default async function handler(req: VercelApiRequest, res: VercelApiResponse) {
  try {
    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
      return res.status(204).end();
    }

    if (req.method !== "POST") {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      return res.status(405).json({ error: "Method not allowed. Gunakan POST." });
    }

    let parsedBody: AiBaristaRequestBody | undefined;
    if (typeof req.body === "string") {
      try {
        parsedBody = JSON.parse(req.body) as AiBaristaRequestBody;
      } catch {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        return res.status(400).json({ error: "Format request body JSON tidak valid." });
      }
    } else if (Buffer.isBuffer(req.body)) {
      try {
        parsedBody = JSON.parse(req.body.toString("utf-8")) as AiBaristaRequestBody;
      } catch {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        return res.status(400).json({ error: "Format request body JSON tidak valid." });
      }
    } else {
      parsedBody = req.body as AiBaristaRequestBody | undefined;
    }

    const acceptHeader = String(req.headers?.accept || "");
    const wantsStream = Boolean(parsedBody?.stream) || acceptHeader.includes("text/event-stream");

    if (wantsStream) {
      await streamAiBaristaRequest(parsedBody, res);
      return;
    }

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const result = await processAiBaristaRequest(parsedBody);
    return res.status(result.statusCode).json(result.payload);
  } catch (err) {
    console.error("Unhandled /api/ai-barista error:", err);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.status(500).json({
      error: "Terjadi kesalahan internal pada endpoint /api/ai-barista.",
    });
  }
}
