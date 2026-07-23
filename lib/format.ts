import type { Card } from "./types";

/** Short header debaters say before reading: "Smith 23". */
export function citeShort(card: Card): string {
  const yr = (card.date || "").match(/\d{4}/)?.[0];
  const shortYr = yr ? "'" + yr.slice(2) : card.date || "";
  return [card.author || "Unknown", shortYr].filter(Boolean).join(" ").trim();
}

/** Full citation line under the tag. */
export function citeFull(card: Card): string {
  const who = [card.author, card.qualifications].filter(Boolean).join(", ");
  const when = card.date ? ` (${card.date})` : "";
  const where = card.source ? `. ${card.source}` : "";
  const link = card.url ? `. ${card.url}` : "";
  return `${who}${when}${where}${link}`.trim();
}

/** Plain-text rendering of one card (for copy-to-clipboard). */
export function cardToText(card: Card): string {
  return [
    card.tag,
    citeFull(card),
    "",
    card.body,
  ]
    .filter((l) => l !== undefined)
    .join("\n");
}
