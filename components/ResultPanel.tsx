"use client";

import { useState } from "react";
import type { ActiveResult } from "@/lib/types";
import { downloadExport } from "@/lib/api";
import { spokenWordsInCards, secondsForWords, formatClock } from "@/lib/timing";
import { CaseView } from "./CaseView";
import { CardView } from "./CardView";
import { Button } from "./ui";

export function ResultPanel({
  result,
  onSave,
  saved,
}: {
  result: ActiveResult;
  onSave: () => void;
  saved: boolean;
}) {
  const [exporting, setExporting] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const title =
    result.kind === "case"
      ? `${result.data.side} case — ${result.data.topic}`
      : result.title;

  const doExport = async (format: "docx" | "pdf") => {
    setExportError(null);
    setExporting(format);
    try {
      await downloadExport(
        format,
        result.kind,
        result.kind === "case" ? result.data : result.data,
        title,
      );
    } catch (e) {
      setExportError(e instanceof Error ? e.message : "Export failed.");
    } finally {
      setExporting(null);
    }
  };

  const isEmpty =
    result.kind === "cards" && result.data.length === 0;

  return (
    <div className="rounded-xl border border-ink/15 bg-parchment/80 p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => doExport("docx")}
          disabled={!!exporting || isEmpty}
        >
          {exporting === "docx" ? "…" : "⬇ Word"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => doExport("pdf")}
          disabled={!!exporting || isEmpty}
        >
          {exporting === "pdf" ? "…" : "⬇ PDF"}
        </Button>
        <Button onClick={onSave} disabled={saved || isEmpty}>
          {saved ? "✓ Saved" : "★ Save"}
        </Button>
      </div>

      {exportError ? (
        <p className="mb-3 rounded-md bg-neg/10 px-3 py-2 text-sm text-neg">
          {exportError}
        </p>
      ) : null}

      {result.kind === "case" ? (
        <CaseView data={result.data} />
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-ink">{result.title}</h2>
            <span className="shrink-0 text-sm text-ink/50">
              {result.data.length} card{result.data.length === 1 ? "" : "s"}
              {result.data.length > 0
                ? ` · ⏱ ≈ ${formatClock(
                    secondsForWords(spokenWordsInCards(result.data)),
                  )} read`
                : ""}
            </span>
          </div>
          <p className="mb-4 rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-xs text-ink/70">
            ⚠ AI-generated cards still need a human evidence check — open each
            source and confirm the quote, author, and date before reading it in
            round.
          </p>
          {isEmpty ? (
            <p className="text-sm text-ink/60">
              No verifiable cards came back. Try rephrasing, or paste a specific
              article in the Link tab.
            </p>
          ) : (
            <div className="space-y-3">
              {result.data.map((card) => (
                <CardView key={card.id} card={card} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
