"use client";

import { useState } from "react";
import type { Card } from "@/lib/types";
import { segmentBody } from "@/lib/highlight";
import { citeFull, cardToText } from "@/lib/format";
import { spokenWordsInCard, secondsForWords, formatClock, WPM } from "@/lib/timing";

export function CardView({ card }: { card: Card }) {
  const [copied, setCopied] = useState(false);
  const segs = segmentBody(card.body, card.highlights);
  const readSeconds = secondsForWords(spokenWordsInCard(card));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cardToText(card));
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard blocked — ignore */
    }
  };

  return (
    <article className="rounded-lg border border-ink/15 bg-white/70 p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-bold leading-snug text-ink">{card.tag}</h4>
        <div className="flex shrink-0 items-center gap-2">
          <span
            className="text-xs text-ink/40"
            title={`Estimated time to read this card's tag + highlights aloud at ${WPM} wpm`}
          >
            ⏱ ~{formatClock(readSeconds)}
          </span>
          <button
            onClick={copy}
            title="Copy card text"
            className="text-xs text-ink/40 hover:text-accent"
          >
            {copied ? "copied!" : "copy"}
          </button>
        </div>
      </div>
      <p className="mt-0.5 text-xs italic text-ink/60">
        {citeFull(card) || "— citation missing —"}
      </p>
      <p className="card-body mt-2">
        {segs.map((s, i) =>
          s.hot ? (
            <mark key={i} className="card-highlight bg-transparent">
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </p>
      {card.url ? (
        <a
          href={card.url}
          target="_blank"
          rel="noreferrer"
          className="mt-1.5 inline-block text-xs text-aff underline underline-offset-2"
        >
          source ↗
        </a>
      ) : null}
    </article>
  );
}
