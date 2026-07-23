import { clientFromHeader } from "@/lib/gemini";
import { caseSystem, casePrompt } from "@/lib/prompts";
import { caseJsonSchema, zCasePayload } from "@/lib/schemas";
import { generateStructured } from "@/lib/generate";
import { caseFromRaw } from "@/lib/transform";
import { clampSeconds } from "@/lib/timing";
import { fail, handleError } from "@/lib/respond";
import type { Side } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const { topic, side, targetSeconds } = (await req.json()) as {
      topic?: string;
      side?: string;
      targetSeconds?: number;
    };
    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return fail("Enter a topic or resolution.");
    }
    const s: Side = side === "NEG" ? "NEG" : "AFF";
    const client = clientFromHeader(req);

    const raw = await generateStructured(
      client,
      caseSystem(),
      casePrompt(topic.trim(), s, clampSeconds(targetSeconds)),
      caseJsonSchema as unknown as Record<string, unknown>,
      zCasePayload,
      18000,
    );
    return Response.json({ case: caseFromRaw(raw, topic.trim(), s) });
  } catch (e) {
    return handleError(e);
  }
}
