// Server-only: fetch a URL and pull out the readable article text.
import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import type { ExtractedSource } from "./types";

const MAX_CHARS = 24000;

export async function extractFromUrl(url: string): Promise<ExtractedSource> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("That doesn't look like a valid URL.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http(s) links are supported.");
  }

  const res = await fetch(parsed.toString(), {
    headers: {
      // Some sites block obvious bots; present a normal-ish UA.
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      accept: "text/html,application/xhtml+xml",
    },
    redirect: "follow",
  });
  if (!res.ok) {
    throw new Error(`Couldn't fetch the page (HTTP ${res.status}).`);
  }
  const html = await res.text();

  const dom = new JSDOM(html, { url: parsed.toString() });
  const reader = new Readability(dom.window.document);
  const article = reader.parse();

  const text = (article?.textContent || "").replace(/\s+\n/g, "\n").trim();
  if (!text || text.length < 200) {
    throw new Error(
      "Couldn't extract readable article text from that page (it may be paywalled or JS-rendered).",
    );
  }

  return {
    title: article?.title || dom.window.document.title || parsed.hostname,
    byline: article?.byline || undefined,
    text: text.slice(0, MAX_CHARS),
    url: parsed.toString(),
  };
}
