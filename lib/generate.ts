import type { GoogleGenAI, Schema } from "@google/genai";
import { z } from "zod";
import { MODEL, GOOGLE_SEARCH_TOOL } from "./gemini";
import { extractMarkedJson } from "./prompts";
import { zCardsPayload, type RawCard } from "./schemas";

/**
 * Structured-output generation: forces the model to emit JSON matching `schema`
 * (Gemini `responseMimeType` + `responseSchema`), then validates it on our side
 * with Zod. Used by the case, grounded-cards, and assembly routes.
 */
export async function generateStructured<T>(
  client: GoogleGenAI,
  system: string,
  prompt: string,
  schema: Record<string, unknown>,
  zSchema: z.ZodType<T>,
  maxTokens = 16000,
): Promise<T> {
  const res = await client.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      systemInstruction: system,
      maxOutputTokens: maxTokens,
      responseMimeType: "application/json",
      responseSchema: schema as unknown as Schema,
    },
  });

  const text = res.text ?? "";
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The model did not return valid JSON. Try again.");
  }
  return zSchema.parse(parsed);
}

/**
 * Web-search-grounded card generation. Google Search grounding can't be
 * combined with a JSON responseSchema, so we ask for JSON between sentinel
 * markers and parse it out. Grounding resolves within the single call.
 */
export async function generateWebCards(
  client: GoogleGenAI,
  system: string,
  prompt: string,
  maxTokens = 16000,
): Promise<RawCard[]> {
  const res = await client.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      systemInstruction: system,
      maxOutputTokens: maxTokens,
      tools: [GOOGLE_SEARCH_TOOL],
    },
  });

  const text = res.text ?? "";
  const json = extractMarkedJson(text);
  if (!json) {
    throw new Error(
      "Couldn't find structured cards in the search results. Try rephrasing the question.",
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error("The model returned malformed card JSON. Try again.");
  }
  return zCardsPayload.parse(parsed).cards;
}
