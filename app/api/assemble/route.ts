import { clientFromHeader } from "@/lib/gemini";
import { assemblySystem, assemblyPrompt } from "@/lib/prompts";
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
    const { topic, side, sourceText, targetSeconds } = (await req.json()) as {
      topic?: string;
      side?: string;
      sourceText?: string;
      targetSeconds?: number;
    };
    if (!sourceText || !sourceText.trim()) {
      return fail("No card text to assemble — upload a document first.");
    }
    if (!topic || !topic.trim()) {
      return fail("Enter a topic or resolution to build the case around.");
    }
    const s: Side = side === "NEG" ? "NEG" : "AFF";
    const client = clientFromHeader(req);

    const raw = await generateStructured(
      client,
      assemblySystem(),
      assemblyPrompt(topic.trim(), s, sourceText.slice(0, 40000), clampSeconds(targetSeconds)),
      caseJsonSchema as unknown as Record<string, unknown>,
      zCasePayload,
      20000,
    );
    return Response.json({ case: caseFromRaw(raw, topic.trim(), s) });
  } catch (e) {
    return handleError(e);
  }
}
