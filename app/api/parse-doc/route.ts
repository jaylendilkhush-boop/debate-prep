import { fileToText } from "@/lib/parse";
import { fail, handleError } from "@/lib/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_BYTES = 15 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("No file uploaded.");
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length > MAX_BYTES) return fail("File is too large (max 15 MB).");

    const text = await fileToText(file.name, file.type, buf);
    if (!text.trim()) {
      return fail("Couldn't extract any text from that file.");
    }
    return Response.json({ text: text.slice(0, 60000), filename: file.name });
  } catch (e) {
    return handleError(e);
  }
}
