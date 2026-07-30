import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Initialize Gemini AI Client (Server Side)
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is missing. AI Barista will run in fallback smart mode.");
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

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Barista & Recommendation API
  app.post("/api/ai-barista", async (req, res) => {
    try {
      const { prompt, preferences, mode } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.json({
          reply: "Selamat datang di CoffeeVerse AI Barista! Berdasarkan preferensi Anda, kami merekomendasikan **Velvet Vanilla Cold Brew** dengan rasa notes Chocolate & Caramel, manis sedang, dan tingkat keasaman rendah.",
          recommendations: ["c1", "c3"],
          notes: "Fallback response: API key environment variable is ready when set.",
        });
      }

      let systemInstruction = `You are Master Barista Alex from CoffeeVerse, an ultra-premium coffee roastery and boutique cafe. 
You speak in warm, enthusiastic, professional Indonesian (with English coffee terminology where appropriate like 'tasting notes', 'mouthfeel', 'acidity', 'body').
Provide personalized coffee recommendations based on taste preferences (roast level, milk vs black, sweetness, caffeine sensitivity, flavor profile).
Format response nicely in Markdown with clear bullets and bold headers.`;

      let userMessage = prompt;
      if (mode === "recommendation" && preferences) {
        userMessage = `Halo Barista! Saya mencari kopi ideal. 
- Suka Jenis: ${preferences.type || "Semua"}
- Level Roasting: ${preferences.roast || "Medium"}
- Suka Susu: ${preferences.milk ? "Ya" : "Tidak/Hitam"}
- Flavor Notes Favorit: ${preferences.flavorNotes?.join(", ") || "Chocolate, Caramel"}
- Tingkat Keasaman (Acidity): ${preferences.acidity || "Low"}
- Waktu Minum: ${preferences.timeOfDay || "Pagi Hari"}

Tolong berikan racikan & rekomendasi kopi CoffeeVerse terbaik untuk saya lengkap dengan alasan & tips menikmati!`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userMessage || "Rekomendasikan kopi signature CoffeeVerse terbaik untuk pecinta kopi manis gurih.",
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "Terima kasih telah bertanya pada Barista CoffeeVerse!";
      res.json({ reply: replyText });
    } catch (error: any) {
      console.error("AI Barista error:", error);
      res.status(500).json({
        error: "Gagal menghubungi AI Barista.",
        details: error?.message || "Unknown error",
      });
    }
  });

  // Vite middleware for dev or Static serving for prod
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
    console.log(`☕ CoffeeVerse Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
