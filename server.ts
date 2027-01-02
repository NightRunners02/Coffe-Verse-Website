import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import {
  processAiBaristaRequest,
  streamAiBaristaRequest,
  type AiBaristaRequestBody,
} from "./api/ai-barista";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "4mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  app.post("/api/ai-barista", async (req, res) => {
    const body = req.body as AiBaristaRequestBody | undefined;
    const accept = String(req.headers.accept || "");
    if (body?.stream || accept.includes("text/event-stream")) {
      await streamAiBaristaRequest(body, res);
      return;
    }
    const result = await processAiBaristaRequest(body);
    return res.status(result.statusCode).json(result.payload);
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
