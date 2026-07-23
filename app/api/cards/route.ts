import { clientFromHeader } from "@/lib/gemini";
import {
  cardsSystem,
  groundedCardsPrompt,
  webCardsPrompt,
} from "@/lib/prompts";
import { cardsJsonSchema, zCardsPayload } from "@/lib/schemas";
import { generateStructured, generateWebCards } from "@/lib/generate";
import { cardsFromRaw } from "@/lib/transform";
import { clampSeconds } from "@/lib/timing";
import { fail, handleError } from "@/lib/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function clampCount(n: unknown): number {
  const v = typeof n === "number" ? n : parseInt(String(n), 10);
  if (!Number.isFinite(v)) return 4;
  return Math.min(8, Math.max(1, Math.round(v)));
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      question?: string;
      sourceText?: string;
      instruction?: string;
      count?: number;
      targetSeconds?: number;
    };
    const count = clampCount(body.count);
    const targetSeconds = clampSeconds(body.targetSeconds);
    const client = clientFromHeader(req);

    // Grounded path (link / pasted source): cut strictly from provided text.
    if (body.sourceText && body.sourceText.trim().length > 0) {
      const instruction = (body.instruction || "the debate topic").toString();
      const payload = await generateStructured(
        client,
        cardsSystem(true),
        groundedCardsPrompt(instruction, body.sourceText.slice(0, 24000), count, targetSeconds),
        cardsJsonSchema as unknown as Record<string, unknown>,
        zCardsPayload,
      );
      return Response.json({ cards: cardsFromRaw(payload.cards, true) });
    }

    // Web-search path (question only): real, citable sources.
    if (body.question && body.question.trim().length > 0) {
      const raws = await generateWebCards(
        client,
        cardsSystem(false),
        webCardsPrompt(body.question.trim(), count, targetSeconds),
      );
      return Response.json({ cards: cardsFromRaw(raws, true) });
    }

    return fail("Enter a research question, or provide source text.");
  } catch (e) {
    return handleError(e);
  }
}
