import { GoogleGenAI } from "@google/genai";

export interface CatalogItemContext {
  id: string;
  name: string;
  category?: string;
  price?: number;
  discountPrice?: number;
  origin?: string;
  roastLevel?: string;
  tasteNotes?: string[];
  description?: string;
}

export interface StoreContext {
  name: string;
  city?: string;
  address?: string;
  hours?: string;
}

export interface CouponContext {
  code: string;
  description?: string;
  type?: string;
  value?: number;
}

export interface GuideContext {
  title: string;
  category?: string;
  summary?: string;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AiBaristaRequestBody {
  prompt?: string;
  mode?: "quiz" | "custom";
  preferences?: {
    type?: string;
    roast?: string;
    milk?: boolean;
    flavorNotes?: string[];
    acidity?: string;
    timeOfDay?: string;
  };
  history?: ChatTurn[];
  catalog?: CatalogItemContext[];
  stores?: StoreContext[];
  coupons?: CouponContext[];
  guides?: GuideContext[];
}

interface VercelApiRequest {
  method?: string;
  body?: unknown;
}

interface VercelApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelApiResponse;
  json: (data: unknown) => void;
  end: () => void;
}

const AI_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description:
        "Jawaban hangat, profesional, dan ringkas dalam bahasa Indonesia (boleh menyertakan istilah kopi seperti tasting notes, acidity, body, mouthfeel). Gunakan paragraf dan poin singkat agar mudah dibaca.",
    },
    recommendedProductIds: {
      type: "array",
      items: { type: "string" },
      description:
        "Maksimal 4 ID produk yang PERSIS cocok dari daftar katalog website yang diberikan.",
    },
    brewRecipe: {
      type: "object",
      properties: {
        method: { type: "string" },
        ratio: { type: "string" },
        temperature: { type: "string" },
        grindSize: { type: "string" },
        steps: {
          type: "array",
          items: { type: "string" },
        },
      },
      required: ["method", "ratio", "temperature", "grindSize", "steps"],
    },
    followUpSuggestions: {
      type: "array",
      items: { type: "string" },
      description: "2 sampai 3 ide pertanyaan lanjutan singkat dalam bahasa Indonesia.",
    },
  },
  required: ["reply", "recommendedProductIds", "followUpSuggestions"],
};

export async function processAiBaristaRequest(
  rawBody: AiBaristaRequestBody | undefined
): Promise<{ statusCode: number; payload: Record<string, unknown> }> {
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

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const {
      prompt,
      preferences,
      mode,
      history = [],
      catalog = [],
      stores = [],
      coupons = [],
      guides = [],
    } = rawBody || {};

    const safeCatalog = Array.isArray(catalog) ? catalog.slice(0, 30) : [];
    const catalogText = safeCatalog
      .map(
        (p) =>
          `- [${p.id}] ${p.name} | Kategori: ${p.category || "-"} | Harga: Rp ${(
            p.discountPrice || p.price || 0
          ).toLocaleString("id-ID")} | Origin: ${p.origin || "-"} | Roast: ${
            p.roastLevel || "-"
          } | Notes: ${(p.tasteNotes || []).join(", ") || "-"}`
      )
      .join("\n");

    const storesText = (Array.isArray(stores) ? stores.slice(0, 10) : [])
      .map((s) => `- ${s.name} (${s.city || "-"}): ${s.address || "-"} · Jam: ${s.hours || "-"}`)
      .join("\n");

    const couponsText = (Array.isArray(coupons) ? coupons.slice(0, 8) : [])
      .map((c) => `- ${c.code}: ${c.description || ""}`)
      .join("\n");

    const guidesText = (Array.isArray(guides) ? guides.slice(0, 10) : [])
      .map((g) => `- ${g.title} (${g.category || "Guide"}): ${g.summary || ""}`)
      .join("\n");

    const systemInstruction = `Kamu adalah Master Barista Alex dari CoffeeVerse Elite, roastery kopi spesialti premium Indonesia.
Tugasmu:
1. Berikan rekomendasi kopi yang akurat berdasarkan data katalog CoffeeVerse di bawah. Jangan pernah mengarang nama produk atau ID produk yang tidak ada di katalog.
2. Sesuaikan jawaban dengan preferensi pelanggan (jenis sajian, susu vs hitam, tingkat keasaman, aroma notes, waktu minum) atau pertanyaan langsung mereka.
3. Jika relevan (terutama untuk manual brew, biji kopi, atau pertanyaan cara seduh), isi objek \`brewRecipe\` dengan takaran rasio, suhu air, ukuran gilingan, dan langkah ringkas.
4. Sertakan informasi outlet atau promo aktif jika pelanggan menanyakan lokasi, jam buka, atau diskon.
5. Gunakan bahasa Indonesia yang hangat, natural, profesional, dan bebas emoji berlebihan.

KATALOG COFFEEVERSE:
${catalogText || "(Belum ada katalog terlampir)"}

LOKASI OUTLET:
${storesText || "(Tidak tersedia)"}

PROMO / VOUCHER AKTIF:
${couponsText || "(Tidak tersedia)"}

PANDUAN SEDUH & ARTIKEL:
${guidesText || "(Tidak tersedia)"}`;

    const recentHistory = (Array.isArray(history) ? history.slice(-6) : [])
      .map((turn) => `${turn.role === "assistant" ? "Barista Alex" : "Pelanggan"}: ${turn.content}`)
      .join("\n");

    let userPrompt = (prompt || "").trim();
    if (mode === "quiz" && preferences) {
      userPrompt = `Saya ingin rekomendasi kopi berdasarkan preferensi berikut:
- Jenis Sajian: ${preferences.type || "Bebas"}
- Level Roasting: ${preferences.roast || "Medium"}
- Suka Susu: ${preferences.milk ? "Ya (creamy/latte)" : "Tidak (kopi hitam/filter)"}
- Flavor Notes Favorit: ${preferences.flavorNotes?.join(", ") || "Chocolate, Caramel"}
- Tingkat Keasaman (Acidity): ${preferences.acidity || "Low"}
- Waktu Minum: ${preferences.timeOfDay || "Pagi Hari"}

Tolong pilihkan maksimal 3–4 produk terbaik dari katalog CoffeeVerse, jelaskan alasan kecocokannya, dan sertakan resep seduh praktis jika sesuai.`;
    }

    if (!userPrompt) {
      return {
        statusCode: 400,
        payload: { error: "Pertanyaan tidak boleh kosong." },
      };
    }

    const fullInput = recentHistory
      ? `Riwayat Percakapan Sebelumnya:\n${recentHistory}\n\nPertanyaan Terbaru Pelanggan:\n${userPrompt}`
      : userPrompt;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction: systemInstruction,
      input: fullInput,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: AI_RESPONSE_SCHEMA,
      },
      store: false,
    });

    const rawText = interaction.output_text || "";

    if (!rawText) {
      return {
        statusCode: 502,
        payload: {
          error: "AI Barista tidak mengembalikan respons teks. Silakan coba kembali.",
        },
      };
    }

    let parsed: {
      reply?: string;
      recommendedProductIds?: string[];
      brewRecipe?: {
        method: string;
        ratio: string;
        temperature: string;
        grindSize: string;
        steps: string[];
      };
      followUpSuggestions?: string[];
    };

    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        reply: rawText,
        recommendedProductIds: [],
        followUpSuggestions: [],
      };
    }

    const validIds = new Set(safeCatalog.map((p) => p.id));
    const matchedIds = Array.isArray(parsed.recommendedProductIds)
      ? parsed.recommendedProductIds.filter((id) => typeof id === "string" && validIds.has(id)).slice(0, 4)
      : [];

    return {
      statusCode: 200,
      payload: {
        reply: parsed.reply || "Terima kasih telah berkonsultasi bersama Barista Alex!",
        recommendedProductIds: matchedIds,
        brewRecipe: parsed.brewRecipe || null,
        followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
          ? parsed.followUpSuggestions.slice(0, 3)
          : [],
      },
    };
  } catch (error: unknown) {
    const errObj = error as { status?: number; message?: string };
    console.error("AI Barista error:", errObj?.message || error);
    const statusCode =
      errObj?.status && errObj.status >= 400 && errObj.status < 600 ? errObj.status : 500;
    const friendlyMessage =
      statusCode === 429
        ? "AI Barista sedang menerima banyak permintaan. Mohon tunggu sejenak dan coba lagi."
        : statusCode === 401 || statusCode === 403
        ? "GEMINI_API_KEY ditolak atau tidak memiliki izin akses model. Periksa kembali key di Environment Variables."
        : "Gagal menghubungi AI Barista. Silakan coba kembali beberapa saat lagi.";
    return {
      statusCode,
      payload: { error: friendlyMessage },
    };
  }
}

export default async function handler(req: VercelApiRequest, res: VercelApiResponse) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  try {
    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      return res.status(204).end();
    }

    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed. Gunakan POST." });
    }

    let parsedBody: AiBaristaRequestBody | undefined;
    if (typeof req.body === "string") {
      try {
        parsedBody = JSON.parse(req.body) as AiBaristaRequestBody;
      } catch {
        return res.status(400).json({ error: "Format request body JSON tidak valid." });
      }
    } else if (Buffer.isBuffer(req.body)) {
      try {
        parsedBody = JSON.parse(req.body.toString("utf-8")) as AiBaristaRequestBody;
      } catch {
        return res.status(400).json({ error: "Format request body JSON tidak valid." });
      }
    } else {
      parsedBody = req.body as AiBaristaRequestBody | undefined;
    }

    const result = await processAiBaristaRequest(parsedBody);
    return res.status(result.statusCode).json(result.payload);
  } catch (err) {
    console.error("Unhandled /api/ai-barista error:", err);
    return res.status(500).json({
      error: "Terjadi kesalahan internal pada endpoint /api/ai-barista.",
    });
  }
}
