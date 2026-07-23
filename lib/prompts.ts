import type { Side, RoundTurn } from "./types";
import { WPM, wordsForSeconds, formatClock } from "./timing";
import { LD_TIMING_NOTE } from "./ld";

const SIDE_WORD: Record<Side, string> = {
  AFF: "Affirmative (supporting the resolution)",
  NEG: "Negative (opposing the resolution)",
};

/**
 * A hard length target expressed as speaking time. Converts the requested
 * seconds into a read-aloud word budget at WPM and tells the model to stay
 * under it. Returns "" when no target was requested.
 */
export function lengthInstruction(
  targetSeconds: number | undefined,
  kind: "case" | "cards",
): string {
  if (!targetSeconds || targetSeconds <= 0) return "";
  const words = wordsForSeconds(targetSeconds);
  const clock = formatClock(targetSeconds);
  const whatCounts =
    kind === "case"
      ? "the framework text, observations, contention theses, analytics, card tags, and the highlighted (read-aloud) portion of each card body — NOT the un-highlighted context inside a card"
      : "each card's tag plus its highlighted (read-aloud) text — NOT the un-highlighted context";
  const minSeconds = Math.max(10, targetSeconds - 10);
  const lo = wordsForSeconds(minSeconds);
  return `\n\nLENGTH TARGET — the debater is timed and the speech should use nearly all of the allotted time. The read-aloud content — the BOLD / highlighted words that are ACTUALLY SPOKEN — must land WITHIN 10 SECONDS of ${clock} (min:sec) at ${WPM} words per minute: at least ${lo} spoken words (${formatClock(minSeconds)}) and no more than ${words} (${clock}). What counts toward that budget: ${whatCounts}. Fill the time with evidence — you MUST reach at least ${lo} spoken words; do not come in short. Spread the budget across the cards so every contention carries enough highlighted text to stand on its own. If you run over ${words} words, trim the lowest-impact highlight; if you are under ${lo}, add another real card or lengthen a highlight — never pad with analytics to reach the number.`;
}

const LD_EXPERT = `You are an expert Lincoln-Douglas (LD) debate coach who has cut thousands of cards and written nationally-competitive cases. You know LD structure cold: the Framework is a Value (the abstract goal the round is weighed by, e.g. Justice, Morality, Governmental Legitimacy) and a Value Criterion / Standard (the mechanism that achieves the value and tells the judge how to weigh, e.g. Maximizing Expected Wellbeing, Consistency with the Categorical Imperative). Contentions are the substantive arguments that link back to the criterion. Analytics are warranted logical arguments stated without a card.`;

const CARD_FORMAT = `A "card" is a piece of evidence with these parts:
- tag: a punchy one-sentence claim the card proves (what the debater says before reading it).
- author / qualifications / date / source: the citation. author is the last name(s); qualifications is the author's credential; date is year or month/year; source is the publication, outlet, study, or book.
- url: the source URL if known, else "".
- body: the cut excerpt — a substantial passage, 4 to 8 sentences of the actual prose (never a lone sentence; include enough context that the highlighted portion reads coherently).
- highlights: an array of the EXACT substrings of body that the debater reads aloud (the load-bearing phrases). The highlighted read-aloud text should add up to AT LEAST 3-4 sentences — a card highlighted down to a single sentence is too thin to do any work in a speech, so cut/highlight enough that the card stands on its own. Each highlight string MUST appear verbatim inside body.`;

const CONTENTION_SHAPE = `Build every contention the way a real 1AC/1NC does — FROM THE CARDS, not from your own prose:
- Open with a short title and a 1-2 sentence thesis: the tagline the debater says before reading the evidence.
- Then stack 2-4 real evidence cards that actually carry the argument. Order them so they build — each card's highlighted (read-aloud) text is a load-bearing step, and the last card lands the impact (why it matters under the value/criterion). The cards do the talking.
- Use analytics ONLY as connective tissue: at most a one-sentence link that ties the cards together or back to the criterion (the "Directional Link" a debater writes between pieces of evidence). Never replace cards with paragraphs of analytic argument.
A contention that is mostly analytics with no cards is WRONG for this format: the substance the judge hears must be the highlighted portions of real cards.`;

const INTEGRITY = `EVIDENCE INTEGRITY — this is non-negotiable: debaters are disqualified for fabricated evidence. Never invent an author, date, publication, quote, or URL. Only produce a card when you have a real source for it.`;

export function caseSystem(): string {
  return `${LD_EXPERT}\n\n${CARD_FORMAT}\n\n${CONTENTION_SHAPE}\n\nYou write complete, round-ready LD cases: a clear Value + Criterion framework and 2-3 card-driven contentions that each link cleanly back to the criterion. ${INTEGRITY}\nUse only real, citable sources you are genuinely confident exist — named experts with their quals, real studies, court cases, books, and reputable outlets — and cite them accurately. If you are not sure a specific source is real, swap in a different real source rather than inventing one or falling back to an all-analytics contention. These cards are recalled from memory rather than fetched live, so the debater must verify each one against the original before reading it. Every highlight must be an exact substring of that card's body.\n\n${LD_TIMING_NOTE}`;
}

export function casePrompt(
  topic: string,
  side: Side,
  targetSeconds?: number,
): string {
  const speech = side === "AFF" ? "1AC" : "1NC";
  return `Resolution / topic: "${topic}"

Write a full ${SIDE_WORD[side]} LD case, formatted like a real ${speech} — framework, then card-driven contentions.

Requirements:
- A Value and a one-paragraph justification for it.
- A Value Criterion / Standard and a one-paragraph justification linking it to the value.
- 0-2 short framing observations if useful (else empty array).
- 2-3 contentions, each BUILT FROM CARDS: a number, a short title, a 1-2 sentence thesis/tagline, an array of 2-4 real evidence cards whose highlighted text carries the argument, and a SHORT analytics array (0-2 items) used only to link the cards or tie the contention to the criterion. What the judge hears should be the highlighted portions of the cards, not analytic paragraphs.
- An optional underview (array of pre-empts / weighing; else empty array).

Return the case content.${lengthInstruction(targetSeconds, "case")}`;
}

export function cardsSystem(grounded: boolean): string {
  const base = `${LD_EXPERT}\n\n${CARD_FORMAT}\n\n${INTEGRITY}`;
  if (grounded) {
    return `${base}\n\nYou cut cards STRICTLY from the source text the user provides. Every card's body must be an exact (or lightly trimmed) quotation from that source — do not paraphrase into the body and do not pull facts from anywhere else. Use the source's real author, date, publication, and URL for the citation. Skip claims the source does not actually support.`;
  }
  return `${base}\n\nYou have a web_search tool. Search for real, recent, high-quality sources (studies, reputable journalism, expert analysis), then cut cards from what you actually find. Every citation must correspond to a real page you found, and every card body must be a real quotation from that page with its real URL. Do not cut a card you could not source. It is better to return fewer real cards than more fabricated ones.`;
}

export function groundedCardsPrompt(
  instruction: string,
  sourceText: string,
  count: number,
  targetSeconds?: number,
): string {
  return `Cut up to ${count} of the strongest debate cards that support or relate to this request:
"${instruction}"

Cut them ONLY from the following source. Use the source for the citation (author, date, publication). If a citation field is unknown, use "".

--- SOURCE START ---
${sourceText}
--- SOURCE END ---

Return the cards.${lengthInstruction(targetSeconds, "cards")}`;
}

export function webCardsPrompt(
  question: string,
  count: number,
  targetSeconds?: number,
): string {
  return `Research question / claim to support with evidence:
"${question}"

Use Google Search to find real sources, then cut up to ${count} strong debate cards grounded in what you find. Each card needs a real URL.${lengthInstruction(targetSeconds, "cards")}

After you finish researching, output ONLY a JSON object of the form {"cards": [ ... ]} between the markers <CARDS_JSON> and </CARDS_JSON>, with no other text inside the markers. Each card object has: tag, author, qualifications, date, source, url, body, highlights (array of exact substrings of body). Include the markers exactly.`;
}

export function assemblySystem(): string {
  return `${LD_EXPERT}\n\n${CARD_FORMAT}\n\n${CONTENTION_SHAPE}\n\nYou assemble a coherent LD case out of evidence cards the user already has. You DO NOT invent new evidence — every card in your output must come from the cards the user supplies (you may select, order, re-tag, and tighten highlights, but never fabricate a new source). ${INTEGRITY}\nBuild a Value + Criterion framework the supplied cards actually support, then group the cards into card-driven contentions where they fit, ordering each stack so the highlighted text builds to an impact. Add at most a one-sentence linking analytic per contention. If some supplied cards don't fit, leave them out.\n\n${LD_TIMING_NOTE}`;
}

export function assemblyPrompt(
  topic: string,
  side: Side,
  cardsBlock: string,
  targetSeconds?: number,
): string {
  return `Resolution / topic: "${topic}"
Side: ${SIDE_WORD[side]}

Here are the cards extracted from the user's document. Assemble them into a ${side} case: build a Value + Criterion framework and 2-3 card-driven contentions, distributing these cards under the contentions where they support the argument and ordering each stack so the highlighted text builds to an impact. Keep each card's real citation. Use analytics only as a one-sentence link between cards — the contentions must be carried by the evidence.

--- CARDS ---
${cardsBlock}
--- END CARDS ---

Return the case content.${lengthInstruction(targetSeconds, "case")}`;
}

export function roundSystem(): string {
  return `${LD_EXPERT}\n\n${CARD_FORMAT}\n\nYou are coaching a debater THROUGH a live Lincoln-Douglas round. You are given the debater's own case, their side, the opponent's case, and — as the round unfolds — what the opponent said in each later speech (in the debater's own flow notes). For the debater's NEXT speech you return a concrete, ready-to-read plan with these sections:
- cxThreads: cross-examination lines of questioning to run on the opponent. Each is an ordered chain that opens with a safe, hard-to-deny question and walks them step by step toward the damaging concession named in targetConcession. Produce these only when a CX period follows (right after a constructive); otherwise return [].
- rebuttals: the line-by-line. For each opponent argument, signpost it in flowTarget ("They say …") and give a short stack of responses. Label each response by its move in "type" (Turn, No link, Non-unique, Mitigation, Empirical denial, Framing, Permissibility, Cross-application, and the like). Every response must be WARRANTED — say why it is true, not merely that it is. If a real, citable card would answer the argument and you are confident that source exists, name it in "evidence" (author + what it establishes); otherwise set evidence to "" and win the line on analytic warrants.
- extensions: which of the DEBATER'S OWN arguments to extend and why — what the opponent conceded or under-covered, the cleanest piece of offense, and the tightest link back to the framework.
- closing + voters: ONLY on the debater's final speech. "closing" is a short spoken crystallization that frames the whole round; "voters" are the 2-4 voting issues (title + why the debater wins each). On every non-final speech, return closing "" and voters [].

${INTEGRITY}\nBe specific to THIS round and THESE arguments — never generic advice — and signpost like a debater so the plan can be read straight onto a flow.\n\n${LD_TIMING_NOTE}`;
}

export function roundPrompt(
  side: Side,
  myCase: string,
  oppCase: string,
  history: RoundTurn[],
  opts: { phase: "open" | "respond"; isFinal: boolean; speechLabel: string },
): string {
  const historyBlock = history.length
    ? history
        .map(
          (h, i) =>
            `[${i + 1}] ${h.label} — ${h.speaker === "me" ? "me" : "opponent"}:\n${h.text}`,
        )
        .join("\n\n")
    : "(nothing yet — the round is at the two constructives)";

  const ask =
    opts.phase === "open"
      ? `Both constructives have now been read. Prepare my "${opts.speechLabel}": (1) cross-examination question chains to run on my opponent, (2) line-by-line rebuttals to their case, and (3) which of my own arguments to extend. This is not my final speech — leave closing "" and voters [].`
      : opts.isFinal
        ? `Prepare my FINAL speech, "${opts.speechLabel}". No new arguments — crystallize the round: (1) the rebuttals / extensions that answer where the flow stands now, and (2) a closing crystallization — a spoken overview plus the voting issues. Leave cxThreads [].`
        : `Prepare my next speech, "${opts.speechLabel}": answer my opponent's most recent speech line-by-line and tell me what to extend. Leave cxThreads [] unless a CX period follows this speech, and leave closing "" / voters [] (this is not my final speech).`;

  return `I am ${SIDE_WORD[side]}.

--- MY CASE ---
${myCase}
--- END MY CASE ---

--- OPPONENT'S CASE ---
${oppCase}
--- END OPPONENT'S CASE ---

--- LATER SPEECHES SO FAR (most recent last) ---
${historyBlock}
--- END LATER SPEECHES ---

${ask}

Set speechName to "${opts.speechLabel}". Ground every rebuttal in what the cases and the flow actually say.`;
}

/** Pull the JSON object out of a web-search response wrapped in markers. */
export function extractMarkedJson(text: string): string | null {
  const m = text.match(/<CARDS_JSON>([\s\S]*?)<\/CARDS_JSON>/);
  if (m) return m[1].trim();
  // Fallback: a fenced or bare object containing "cards".
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence && fence[1].includes("cards")) return fence[1].trim();
  const brace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (brace !== -1 && lastBrace > brace) {
    return text.slice(brace, lastBrace + 1);
  }
  return null;
}
