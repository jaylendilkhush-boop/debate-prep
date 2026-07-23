import type { Card, Contention, DebateCase, Side } from "./types";
import type { RawCard, RawCasePayload } from "./schemas";

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function cardFromRaw(raw: RawCard, grounded: boolean): Card {
  return {
    id: newId(),
    tag: raw.tag,
    author: raw.author,
    qualifications: raw.qualifications || undefined,
    date: raw.date || undefined,
    source: raw.source,
    url: raw.url || undefined,
    body: raw.body,
    // Drop highlights that aren't actually substrings of the body — the UI
    // and Word exporter both rely on highlights existing verbatim in body.
    highlights: (raw.highlights || []).filter(
      (h) => h && raw.body.includes(h),
    ),
    grounded,
  };
}

export function cardsFromRaw(raws: RawCard[], grounded: boolean): Card[] {
  return raws
    .filter((r) => r.body.trim().length > 0 && r.tag.trim().length > 0)
    .map((r) => cardFromRaw(r, grounded));
}

export function caseFromRaw(
  raw: RawCasePayload,
  topic: string,
  side: Side,
): DebateCase {
  const contentions: Contention[] = raw.contentions.map((c, i) => ({
    number: c.number || i + 1,
    title: c.title,
    thesis: c.thesis,
    analytics: c.analytics.filter((a) => a.trim().length > 0),
    // Case cards come from the model's own knowledge (case mode) or from the
    // user's document (assembly) — both are flagged grounded:false here unless
    // a caller overrides, since case-mode cards still need human verification.
    cards: cardsFromRaw(c.cards, false),
  }));

  return {
    id: newId(),
    topic,
    side,
    value: raw.value,
    valueJustification: raw.valueJustification || undefined,
    criterion: raw.criterion,
    criterionJustification: raw.criterionJustification || undefined,
    observations: raw.observations.filter((o) => o.trim().length > 0),
    contentions,
    underview: raw.underview.filter((u) => u.trim().length > 0),
  };
}
