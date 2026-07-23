// Lincoln-Douglas format reference: the speech order + time limits and the
// standing rules. Used by the Rules panel, the round Timer, and folded into the
// generation prompts so cases are written to fit real speech times.
//
// Times follow the NSDA standard. Local circuits (state associations, UIL,
// NCFL, etc.) vary — most notably prep time, which is commonly 3:00–4:00.

import type { Side } from "./types";
import { WPM } from "./timing";

export interface LdSegment {
  /** Short label, e.g. "AC", "1AR", "CX". */
  key: string;
  name: string;
  seconds: number;
  /** Who is speaking (constructives/rebuttals). Omitted for shared CX. */
  side?: Side;
  kind: "speech" | "cx";
  note: string;
}

/** The seven segments of an LD round, in order. */
export const LD_SEQUENCE: LdSegment[] = [
  {
    key: "AC",
    name: "Affirmative Constructive",
    seconds: 6 * 60,
    side: "AFF",
    kind: "speech",
    note: "Aff reads the full case: framework (Value + Criterion) and contentions.",
  },
  {
    key: "CX",
    name: "Cross-Examination (Neg asks Aff)",
    seconds: 3 * 60,
    kind: "cx",
    note: "Neg questions the Aff to clarify and set up arguments.",
  },
  {
    key: "NC",
    name: "Negative Constructive",
    seconds: 7 * 60,
    side: "NEG",
    kind: "speech",
    note: "Neg reads its case AND begins answering the Aff — so the Neg case itself must leave time for line-by-line.",
  },
  {
    key: "CX",
    name: "Cross-Examination (Aff asks Neg)",
    seconds: 3 * 60,
    kind: "cx",
    note: "Aff questions the Neg.",
  },
  {
    key: "1AR",
    name: "First Affirmative Rebuttal",
    seconds: 4 * 60,
    side: "AFF",
    kind: "speech",
    note: "The hardest speech: Aff must answer the entire NC and extend its own case in 4:00.",
  },
  {
    key: "NR",
    name: "Negative Rebuttal",
    seconds: 6 * 60,
    side: "NEG",
    kind: "speech",
    note: "Neg's final speech: crystallize the round and weigh. No new arguments.",
  },
  {
    key: "2AR",
    name: "Second Affirmative Rebuttal",
    seconds: 3 * 60,
    side: "AFF",
    kind: "speech",
    note: "Aff's final speech: weigh and write the ballot. No new arguments.",
  },
];

/** Prep time each debater may use across the round (NSDA standard). */
export const LD_PREP_SECONDS = 4 * 60;

export const LD_RULES: { heading: string; points: string[] }[] = [
  {
    heading: "The format",
    points: [
      "Lincoln-Douglas is a one-on-one values debate on a resolution (the NSDA releases national topics that run roughly two months).",
      "The Affirmative upholds the resolution; the Negative negates it.",
      "The round is weighed through a framework: a Value (the goal, e.g. Justice) and a Value Criterion / Standard (the mechanism for achieving it and the way the judge weighs).",
    ],
  },
  {
    heading: "Speeches & duties",
    points: [
      "Constructives (AC, NC) present cases; rebuttals (1AR, NR, 2AR) extend, answer, and weigh.",
      "The 1AR must cover the entire Negative Constructive — it is the most time-pressured speech.",
      "No new arguments in the final rebuttals (the NR and especially the 2AR); you may only extend and weigh what is already in the round.",
    ],
  },
  {
    heading: "Cross-examination",
    points: [
      "CX is for clarifying positions and setting up arguments — questions and answers, not a speech for new offense.",
      "Time spent in CX is fixed and separate from prep and speech time.",
    ],
  },
  {
    heading: "Prep time",
    points: [
      "Each debater has a fixed total of prep time (4:00 under NSDA rules; many leagues use 3:00) to use between speeches however they like.",
      "Once your prep total is exhausted, you must speak without further preparation.",
    ],
  },
  {
    heading: "Evidence integrity",
    points: [
      "Quotations must be accurate and properly cited (author, qualifications, date, source).",
      "Fabricating, distorting, or misrepresenting evidence is a serious violation and can cost the round or lead to disqualification.",
      "You must be able to provide the full citation and original source on request — verify every AI-drafted card before you read it.",
    ],
  },
  {
    heading: "Delivery & conduct",
    points: [
      "Signpost and go line-by-line so the judge can flow your arguments.",
      "Be civil and professional to your opponent and the judge.",
      "Fast delivery (“spreading”) is common on some circuits but discouraged in traditional LD — read at a speed the judge can follow.",
    ],
  },
];

/** One-paragraph timing context injected into the generation prompts. */
export const LD_TIMING_NOTE =
  `LD speech times (NSDA): Affirmative Constructive 6:00, Negative Constructive 7:00 (which must also start answering the Aff, so the Neg case itself should run shorter), 1AR 4:00, NR 6:00, 2AR 3:00, with about 4:00 of prep per debater. Write so the debater can deliver the read-aloud content comfortably within time at roughly ${WPM} words per minute.`;
