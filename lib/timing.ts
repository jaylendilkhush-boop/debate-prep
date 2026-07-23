// Speaking-time math shared by the generator prompts, the request forms, and
// the result views. Debaters are timed, so "length" is expressed as the number
// of seconds it takes to *say* the read-aloud content at a fixed rate.

import type { Card, DebateCase } from "./types";

/** Assumed delivery rate. A brisk but still-followable competitive LD pace —
 *  fast enough that a 6–7:00 speech holds a full card-driven case, without
 *  resorting to full "spreading." */
export const WPM = 220;

/** Count whitespace-delimited words in a chunk of text. */
export function countWords(text: string | undefined | null): number {
  if (!text) return 0;
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).length;
}

/** Words a debater actually reads aloud from a card: the tag plus the
 *  highlighted (read) portions — or the whole body if nothing is highlighted. */
export function spokenWordsInCard(card: Card): number {
  const tag = countWords(card.tag);
  const read =
    card.highlights && card.highlights.length
      ? card.highlights.reduce((n, h) => n + countWords(h), 0)
      : countWords(card.body);
  return tag + read;
}

/** Words read aloud across a whole case: framework, observations, each
 *  contention's thesis + analytics + cards (tag + highlights), and underview. */
export function spokenWordsInCase(c: DebateCase): number {
  let n = 0;
  n += countWords(c.value) + countWords(c.valueJustification);
  n += countWords(c.criterion) + countWords(c.criterionJustification);
  for (const o of c.observations ?? []) n += countWords(o);
  for (const con of c.contentions) {
    n += countWords(con.title) + countWords(con.thesis);
    for (const a of con.analytics) n += countWords(a);
    for (const card of con.cards) n += spokenWordsInCard(card);
  }
  for (const u of c.underview ?? []) n += countWords(u);
  return n;
}

export function spokenWordsInCards(cards: Card[]): number {
  return cards.reduce((n, c) => n + spokenWordsInCard(c), 0);
}

/** Seconds of speaking for a given word count at WPM. */
export function secondsForWords(words: number): number {
  if (words <= 0) return 0;
  return Math.round((words / WPM) * 60);
}

/** Word budget for a target number of seconds at WPM. */
export function wordsForSeconds(seconds: number): number {
  if (seconds <= 0) return 0;
  return Math.round((seconds / 60) * WPM);
}

/** Normalize an untrusted target-length value from a request body. Returns
 *  undefined (no limit) for missing/zero/invalid input, else clamps to a sane
 *  range (10s .. 45min). */
export function clampSeconds(n: unknown): number | undefined {
  const v = typeof n === "number" ? n : parseInt(String(n ?? ""), 10);
  if (!Number.isFinite(v) || v <= 0) return undefined;
  return Math.min(2700, Math.max(10, Math.round(v)));
}

/** Format a duration in seconds as M:SS. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}
