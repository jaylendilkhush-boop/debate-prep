import { extractFromUrl } from "@/lib/extract";
import { fail, handleError } from "@/lib/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { url } = (await req.json()) as { url?: string };
    if (!url || !url.trim()) return fail("Paste a link to an article.");
    const source = await extractFromUrl(url.trim());
    return Response.json({ source });
  } catch (e) {
    return handleError(e);
  }
}
