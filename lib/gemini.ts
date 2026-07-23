import { GoogleGenAI } from "@google/genai";

export const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

/**
 * Google Search grounding tool — grounds question→cards in real, citable
 * sources. Cannot be combined with a JSON responseSchema, so the web-cards
 * path parses JSON out of the model's text (see generate.ts).
 */
export const GOOGLE_SEARCH_TOOL = { googleSearch: {} } as const;

/**
 * Build a per-request Gemini client from a key the browser supplied in the
 * `x-gemini-key` header. The key lives in the user's browser (localStorage)
 * and is never bundled or persisted server-side.
 */
export function clientFromHeader(req: Request): GoogleGenAI {
  const key = req.headers.get("x-gemini-key")?.trim();
  if (!key) {
    throw new MissingKeyError();
  }
  return new GoogleGenAI({ apiKey: key });
}

export class MissingKeyError extends Error {
  constructor() {
    super("No Gemini API key provided. Add one in Settings.");
    this.name = "MissingKeyError";
  }
}
