"use client";

import type {
  Card,
  DebateCase,
  ExtractedSource,
  RoundPlan,
  RoundTurn,
  Side,
} from "./types";
import { getApiKey } from "./storage";

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-gemini-key": getApiKey(),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function generateCase(
  topic: string,
  side: Side,
  targetSeconds?: number,
): Promise<{ case: DebateCase }> {
  return postJson("/api/case", { topic, side, targetSeconds });
}

export function generateCardsFromQuestion(
  question: string,
  count: number,
  targetSeconds?: number,
): Promise<{ cards: Card[]; notes?: string }> {
  return postJson("/api/cards", { question, count, targetSeconds });
}

export function generateCardsFromSource(
  instruction: string,
  sourceText: string,
  count: number,
  targetSeconds?: number,
): Promise<{ cards: Card[] }> {
  return postJson("/api/cards", { instruction, sourceText, count, targetSeconds });
}

export function extractLink(url: string): Promise<{ source: ExtractedSource }> {
  return postJson("/api/extract-link", { url });
}

export function assembleCase(
  topic: string,
  side: Side,
  sourceText: string,
  targetSeconds?: number,
): Promise<{ case: DebateCase }> {
  return postJson("/api/assemble", { topic, side, sourceText, targetSeconds });
}

export function generateRoundPlan(input: {
  side: Side;
  myCase: string;
  oppCase: string;
  history: RoundTurn[];
  phase: "open" | "respond";
  isFinal: boolean;
  speechLabel: string;
}): Promise<{ plan: RoundPlan }> {
  return postJson("/api/round", input);
}

export async function parseDoc(
  file: File,
): Promise<{ text: string; filename: string }> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/parse-doc", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Upload failed (${res.status})`);
  }
  return data as { text: string; filename: string };
}

export async function downloadExport(
  format: "docx" | "pdf",
  kind: "case" | "cards",
  payload: DebateCase | Card[],
  title: string,
): Promise<void> {
  const res = await fetch("/api/export", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ format, kind, payload, title }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || "Export failed");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = title.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "debate-prep";
  a.href = url;
  a.download = `${safe}.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
