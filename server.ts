import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

interface CatalogItemContext {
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

interface StoreContext {
  name: string;
  city?: string;
  address?: string;
  hours?: string;
}

interface CouponContext {
  code: string;
  description?: string;
  type?: string;
  value?: number;
}

interface GuideContext {
  title: string;
  category?: string;
  summary?: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "4mb" }));

  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.post("/api/ai-barista", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Layanan AI Barista belum terkonfigurasi di server.",
      });
    }

    try {
      const {
        prompt,
        preferences,
        mode,
        history = [],
        catalog = [],
        stores = [],
        coupons = [],
        guides = [],
      } = req.body as {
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
      };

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
        return res.status(400).json({ error: "Pertanyaan tidak boleh kosong." });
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
        return res.status(502).json({
          error: "AI Barista tidak mengembalikan respons teks. Silakan coba kembali.",
        });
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

      return res.json({
        reply: parsed.reply || "Terima kasih telah berkonsultasi bersama Barista Alex!",
        recommendedProductIds: matchedIds,
        brewRecipe: parsed.brewRecipe || null,
        followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
          ? parsed.followUpSuggestions.slice(0, 3)
          : [],
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error("AI Barista error:", errObj?.message || error);
      const statusCode =
        errObj?.status && errObj.status >= 400 && errObj.status < 600 ? errObj.status : 500;
      const friendlyMessage =
        statusCode === 429
          ? "AI Barista sedang menerima banyak permintaan. Mohon tunggu sejenak dan coba lagi."
          : statusCode === 403
          ? "Akses layanan AI ditolak oleh konfigurasi server."
          : "Gagal menghubungi AI Barista. Silakan coba kembali beberapa saat lagi.";
      return res.status(statusCode).json({
        error: friendlyMessage,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CoffeeVerse Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
