import "dotenv/config";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_GEMINI_MODELS,
  DEFAULT_GEMINI_MODEL,
  GeminiServiceError,
  generateGeminiText,
  isGeminiConfigured,
} from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
      res.status(400).json({
        ok: false,
        code: "INVALID_JSON",
        error: "Malformed JSON request body.",
      });
      return;
    }
    next(err);
  });

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: isGeminiConfigured(),
      model: DEFAULT_GEMINI_MODEL,
    });
  });

  app.post("/api/gemini/generate", async (req: Request, res: Response) => {
    const body = req.body as
      | { prompt?: unknown; systemInstruction?: unknown; model?: unknown }
      | undefined;
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const systemInstruction =
      typeof body?.systemInstruction === "string" ? body.systemInstruction.trim() : undefined;
    const requestedModel = typeof body?.model === "string" ? body.model.trim() : undefined;

    if (!prompt) {
      res.status(400).json({
        ok: false,
        code: "INVALID_ARGUMENT",
        error: "Request body must include a non-empty 'prompt' string.",
      });
      return;
    }

    if (prompt.length > 20000) {
      res.status(400).json({
        ok: false,
        code: "INVALID_ARGUMENT",
        error: "Prompt exceeds maximum allowed length of 20000 characters.",
      });
      return;
    }

    if (
      requestedModel &&
      !ALLOWED_GEMINI_MODELS.includes(requestedModel as (typeof ALLOWED_GEMINI_MODELS)[number])
    ) {
      res.status(400).json({
        ok: false,
        code: "INVALID_ARGUMENT",
        error: `Unsupported model. Allowed models: ${ALLOWED_GEMINI_MODELS.join(", ")}.`,
      });
      return;
    }

    try {
      const result = await generateGeminiText({
        prompt,
        systemInstruction,
        model: requestedModel,
      });

      res.json({
        ok: true,
        model: result.model,
        text: result.text,
      });
    } catch (error) {
      if (error instanceof GeminiServiceError) {
        res.status(error.status).json({
          ok: false,
          code: error.code,
          error: error.message,
        });
        return;
      }

      res.status(500).json({
        ok: false,
        code: "INTERNAL_ERROR",
        error: "Unexpected server error while calling Gemini API.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
