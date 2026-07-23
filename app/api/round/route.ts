import { clientFromHeader } from "@/lib/gemini";
import { roundSystem, roundPrompt } from "@/lib/prompts";
import { roundJsonSchema, zRoundPayload } from "@/lib/schemas";
import { generateStructured } from "@/lib/generate";
import { fail, handleError } from "@/lib/respond";
import type { RoundTurn, Side } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      side?: string;
      myCase?: string;
      oppCase?: string;
      history?: RoundTurn[];
      phase?: string;
      isFinal?: boolean;
      speechLabel?: string;
    };

    const myCase = (body.myCase || "").trim();
    const oppCase = (body.oppCase || "").trim();
    if (!myCase) return fail("Add your own case first.");
    if (!oppCase) return fail("Add your opponent's case or flow first.");

    const side: Side = body.side === "NEG" ? "NEG" : "AFF";
    const phase: "open" | "respond" = body.phase === "respond" ? "respond" : "open";
    const isFinal = phase === "respond" && body.isFinal === true;
    const speechLabel =
      (body.speechLabel || "").toString().trim().slice(0, 80) ||
      (phase === "open" ? "My rebuttal" : "My next speech");

    const history: RoundTurn[] = Array.isArray(body.history)
      ? body.history
          .filter((h) => h && typeof h.text === "string" && h.text.trim())
          .map((h) => ({
            speaker: h.speaker === "me" ? "me" : "opponent",
            label: (h.label || "").toString().slice(0, 80),
            text: h.text.toString().slice(0, 20000),
          }))
      : [];

    const client = clientFromHeader(req);
    const plan = await generateStructured(
      client,
      roundSystem(),
      roundPrompt(
        side,
        myCase.slice(0, 30000),
        oppCase.slice(0, 30000),
        history,
        { phase, isFinal, speechLabel },
      ),
      roundJsonSchema as unknown as Record<string, unknown>,
      zRoundPayload,
      18000,
    );

    return Response.json({ plan });
  } catch (e) {
    return handleError(e);
  }
}
