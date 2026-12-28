import { GoogleGenAI } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
export const ALLOWED_GEMINI_MODELS = [
  "gemini-4-hydrogen",
  "gemini-3.5-flash-lite",
] as const;

export class GeminiServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = "GEMINI_ERROR") {
    super(message);
    this.name = "GeminiServiceError";
    this.status = status;
    this.code = code;
  }
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return typeof key === "string" && key.trim().length > 0;
}

export function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiServiceError(
      "GEMINI_API_KEY is not configured in server environment variables. Check Settings > Secrets.",
      500,
      "MISSING_API_KEY"
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 20000,
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function parseEmbeddedError(rawMessage: string): {
  code?: number;
  status?: string;
  message?: string;
} {
  try {
    const parsed = JSON.parse(rawMessage) as {
      error?: { code?: number; status?: string; message?: string };
    };
    if (parsed && typeof parsed === "object" && parsed.error) {
      return parsed.error;
    }
  } catch {
    // Non-JSON error message
  }
  return {};
}

function getErrorStatus(error: unknown, embeddedCode?: number): number | undefined {
  if (error && typeof error === "object") {
    const record = error as Record<string, unknown>;
    if (typeof record.status === "number") return record.status;
    if (typeof record.statusCode === "number") return record.statusCode;
    if (record.error && typeof record.error === "object") {
      const nested = record.error as Record<string, unknown>;
      if (typeof nested.code === "number") return nested.code;
    }
  }
  return embeddedCode;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Unknown Gemini API error";
}

export function classifyGeminiError(error: unknown): GeminiServiceError {
  if (error instanceof GeminiServiceError) {
    return error;
  }

  const rawMessage = getErrorMessage(error);
  const embedded = parseEmbeddedError(rawMessage);
  const status = getErrorStatus(error, embedded.code);
  const cleanMessage = embedded.message || rawMessage;
  const upper = `${embedded.status ?? ""} ${cleanMessage}`.toUpperCase();

  if (
    status === 400 &&
    (upper.includes("API_KEY_INVALID") || upper.includes("API KEY NOT VALID"))
  ) {
    return new GeminiServiceError(
      "Gemini API key is invalid (API_KEY_INVALID). Check GEMINI_API_KEY in Settings > Secrets.",
      400,
      "API_KEY_INVALID"
    );
  }

  if (status === 403 || upper.includes("PERMISSION_DENIED")) {
    return new GeminiServiceError(
      "Gemini API permission denied (PERMISSION_DENIED). Verify GEMINI_API_KEY and project authorization in Settings > Secrets.",
      403,
      "PERMISSION_DENIED"
    );
  }

  if (status === 404 || upper.includes("NOT_FOUND")) {
    return new GeminiServiceError(
      `Gemini model or resource not found: ${cleanMessage}`,
      404,
      "NOT_FOUND"
    );
  }

  if (status === 429 || upper.includes("RESOURCE_EXHAUSTED")) {
    return new GeminiServiceError(
      "Gemini API quota exceeded or rate-limited (RESOURCE_EXHAUSTED). Check quota/billing in Settings > Secrets.",
      429,
      "RESOURCE_EXHAUSTED"
    );
  }

  if (status === 503 || upper.includes("UNAVAILABLE")) {
    return new GeminiServiceError(
      `Gemini model is temporarily unavailable: ${cleanMessage}`,
      503,
      "UNAVAILABLE"
    );
  }

  if (status === 400) {
    return new GeminiServiceError(
      `Invalid Gemini API request: ${cleanMessage}`,
      400,
      "INVALID_ARGUMENT"
    );
  }

  return new GeminiServiceError(
    `Gemini API request failed: ${cleanMessage}`,
    status && status >= 400 && status < 600 ? status : 502,
    "UPSTREAM_ERROR"
  );
}

function isRetryableError(err: GeminiServiceError): boolean {
  return err.status === 429 || err.status >= 500;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface GenerateTextOptions {
  prompt: string;
  systemInstruction?: string;
  model?: string;
}

export interface GenerateTextResult {
  text: string;
  model: string;
}

export async function generateGeminiText(
  options: GenerateTextOptions
): Promise<GenerateTextResult> {
  const prompt = options.prompt?.trim();
  if (!prompt) {
    throw new GeminiServiceError("Prompt must be a non-empty string.", 400, "INVALID_ARGUMENT");
  }

  const model = options.model?.trim() || DEFAULT_GEMINI_MODEL;
  const ai = createGeminiClient();
  const maxAttempts = 3;

  let lastError: GeminiServiceError | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        ...(options.systemInstruction?.trim()
          ? { config: { systemInstruction: options.systemInstruction.trim() } }
          : {}),
      });

      return {
        text: response.text ?? "",
        model,
      };
    } catch (err) {
      const classified = classifyGeminiError(err);
      lastError = classified;

      if (!isRetryableError(classified) || attempt === maxAttempts) {
        throw classified;
      }

      const backoffMs = 300 * Math.pow(2, attempt - 1);
      await sleep(backoffMs);
    }
  }

  throw lastError ?? new GeminiServiceError("Gemini API request failed.", 502, "UPSTREAM_ERROR");
}
