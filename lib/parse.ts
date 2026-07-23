// Server-only document parsing helpers (PDF + DOCX -> plain text).
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

export async function pdfToText(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return result.text || "";
  } finally {
    await parser.destroy().catch(() => {});
  }
}

export async function docxToText(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value || "";
}

export async function fileToText(
  filename: string,
  mime: string,
  buffer: Buffer,
): Promise<string> {
  const name = filename.toLowerCase();
  if (name.endsWith(".pdf") || mime === "application/pdf") {
    return pdfToText(buffer);
  }
  if (
    name.endsWith(".docx") ||
    mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return docxToText(buffer);
  }
  if (name.endsWith(".txt") || name.endsWith(".md") || mime.startsWith("text/")) {
    return buffer.toString("utf8");
  }
  throw new Error(
    `Unsupported file type: ${filename}. Upload a PDF, DOCX, or text file.`,
  );
}
