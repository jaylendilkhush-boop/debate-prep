// Shared domain types for the LD debate prep app.

export type Side = "AFF" | "NEG";

/**
 * A debate evidence "card": the atomic unit debaters read in round.
 * - `tag` is the argument the card proves (bolded above the card).
 * - the citation pieces (`author`/`date`/`source`/`url`) form the cite line.
 * - `body` is the cut excerpt; `highlights` are the exact substrings of `body`
 *   that get read aloud (bold + underline), the rest is context.
 */
export interface Card {
  id: string;
  tag: string;
  author: string;
  qualifications?: string;
  date?: string;
  source: string;
  url?: string;
  body: string;
  highlights: string[];
  /** True when the card is grounded in real provided/searched source text. */
  grounded?: boolean;
}

export interface Contention {
  number: number;
  title: string;
  thesis: string;
  cards: Card[];
  analytics: string[];
}

export interface DebateCase {
  id: string;
  topic: string;
  side: Side;
  value: string;
  valueJustification?: string;
  criterion: string;
  criterionJustification?: string;
  observations?: string[];
  contentions: Contention[];
  underview?: string[];
}

/* ---------------- In-round assistant (CX + rebuttals + closing) ----------------
 * The "Round" mode is turn-based: the debater supplies their own case, their
 * side, and the opponent's case/flow, then after each opponent speech feeds in
 * what was said. Each turn the model returns a RoundPlan for the debater's next
 * speech. */

/** A cross-examination line of questioning: an ordered chain that walks the
 *  opponent from a safe setup toward a damaging concession. */
export interface CxThread {
  goal: string;
  questions: string[];
  targetConcession: string;
}

/** One response on the flow, labelled by its move (Turn / No link / Mitigation
 *  / Framing / Empirical denial / …). */
export interface RebuttalResponse {
  type: string;
  text: string;
}

/** A line-by-line rebuttal: the opponent argument being answered + the stack of
 *  responses, plus any real card/warrant to read. */
export interface RebuttalBlock {
  flowTarget: string;
  responses: RebuttalResponse[];
  evidence: string;
}

/** One of the debater's own arguments to extend, and why it matters. */
export interface Extension {
  argument: string;
  why: string;
}

/** A voting issue for a final/crystallization speech. */
export interface Voter {
  title: string;
  why: string;
}

/** The model's plan for the debater's next speech. Sections are filled as they
 *  apply: `cxThreads` on the first (post-constructive) turn, `closing`/`voters`
 *  only for a final crystallization speech. */
export interface RoundPlan {
  speechName: string;
  overview: string;
  cxThreads: CxThread[];
  rebuttals: RebuttalBlock[];
  extensions: Extension[];
  closing: string;
  voters: Voter[];
}

/** A speech the debater has already logged in the round (their opponent's, in
 *  the debater's own words / flow). */
export interface RoundTurn {
  speaker: "me" | "opponent";
  label: string;
  text: string;
}

export type LibraryItem =
  | { kind: "case"; id: string; createdAt: number; data: DebateCase }
  | {
      kind: "cards";
      id: string;
      createdAt: number;
      title: string;
      data: Card[];
    };

export type AppMode = "case" | "cards" | "link" | "doc" | "round";

export type ActiveResult =
  | { kind: "case"; data: DebateCase }
  | { kind: "cards"; title: string; data: Card[] };

export interface ExtractedSource {
  title: string;
  byline?: string;
  text: string;
  url: string;
}
