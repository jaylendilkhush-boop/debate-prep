import { buildCaseDocx, buildCardsDocx } from "@/lib/docx";
import { buildCasePdf, buildCardsPdf } from "@/lib/pdf";
import { fail, handleError } from "@/lib/respond";
import type { Card, DebateCase } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function POST(req: Request) {
  try {
    const { format, kind, payload, title } = (await req.json()) as {
      format?: "docx" | "pdf";
      kind?: "case" | "cards";
      payload?: DebateCase | Card[];
      title?: string;
    };
    if (format !== "docx" && format !== "pdf") return fail("Bad export format.");
    if (!payload) return fail("Nothing to export.");

    let buffer: Buffer;
    if (kind === "case") {
      const c = payload as DebateCase;
      buffer = format === "pdf" ? await buildCasePdf(c) : await buildCaseDocx(c);
    } else {
      const cards = payload as Card[];
      const t = title || "Cards";
      buffer =
        format === "pdf"
          ? await buildCardsPdf(cards, t)
          : await buildCardsDocx(cards, t);
    }

    return new Response(new Uint8Array(buffer), {
      headers: {
        "content-type": format === "pdf" ? "application/pdf" : DOCX_MIME,
        "content-disposition": "attachment",
      },
    });
  } catch (e) {
    return handleError(e);
  }
}
