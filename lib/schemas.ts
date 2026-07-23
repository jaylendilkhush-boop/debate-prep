import { z } from "zod";

/*
 * Two parallel representations of the model output:
 *  - JSON Schemas passed to the Gemini `responseSchema` (every field listed in
 *    `required` so the model always emits it).
 *  - Zod schemas for tolerant runtime validation on our side (defaults + catch
 *    so a slightly-off model response never hard-crashes a route).
 *
 * The model never assigns `id`/`topic`/`side` — we attach those server-side.
 */

// ---------- JSON Schemas (for output_config.format) ----------

const cardJsonSchema = {
  type: "object",
  properties: {
    tag: { type: "string" },
    author: { type: "string" },
    qualifications: { type: "string" },
    date: { type: "string" },
    source: { type: "string" },
    url: { type: "string" },
    body: { type: "string" },
    highlights: { type: "array", items: { type: "string" } },
  },
  required: [
    "tag",
    "author",
    "qualifications",
    "date",
    "source",
    "url",
    "body",
    "highlights",
  ],
} as const;

export const cardsJsonSchema = {
  type: "object",
  properties: {
    cards: { type: "array", items: cardJsonSchema },
  },
  required: ["cards"],
} as const;

const contentionJsonSchema = {
  type: "object",
  properties: {
    number: { type: "integer" },
    title: { type: "string" },
    thesis: { type: "string" },
    analytics: { type: "array", items: { type: "string" } },
    cards: { type: "array", items: cardJsonSchema },
  },
  required: ["number", "title", "thesis", "analytics", "cards"],
} as const;

export const caseJsonSchema = {
  type: "object",
  properties: {
    value: { type: "string" },
    valueJustification: { type: "string" },
    criterion: { type: "string" },
    criterionJustification: { type: "string" },
    observations: { type: "array", items: { type: "string" } },
    contentions: { type: "array", items: contentionJsonSchema },
    underview: { type: "array", items: { type: "string" } },
  },
  required: [
    "value",
    "valueJustification",
    "criterion",
    "criterionJustification",
    "observations",
    "contentions",
    "underview",
  ],
} as const;

// ---------- Zod schemas (tolerant validation) ----------

const zCard = z.object({
  tag: z.string().catch(""),
  author: z.string().catch(""),
  qualifications: z.string().optional().catch(""),
  date: z.string().optional().catch(""),
  source: z.string().catch(""),
  url: z.string().optional().catch(""),
  body: z.string().catch(""),
  highlights: z.array(z.string()).catch([]),
});

export const zCardsPayload = z.object({
  cards: z.array(zCard).catch([]),
});

const zContention = z.object({
  number: z.number().catch(0),
  title: z.string().catch(""),
  thesis: z.string().catch(""),
  analytics: z.array(z.string()).catch([]),
  cards: z.array(zCard).catch([]),
});

export const zCasePayload = z.object({
  value: z.string().catch(""),
  valueJustification: z.string().optional().catch(""),
  criterion: z.string().catch(""),
  criterionJustification: z.string().optional().catch(""),
  observations: z.array(z.string()).catch([]),
  contentions: z.array(zContention).catch([]),
  underview: z.array(z.string()).catch([]),
});

export type RawCard = z.infer<typeof zCard>;
export type RawCasePayload = z.infer<typeof zCasePayload>;

// ---------- Round assistant (CX + rebuttals + closing) ----------

const cxThreadJsonSchema = {
  type: "object",
  properties: {
    goal: { type: "string" },
    questions: { type: "array", items: { type: "string" } },
    targetConcession: { type: "string" },
  },
  required: ["goal", "questions", "targetConcession"],
} as const;

const rebuttalResponseJsonSchema = {
  type: "object",
  properties: { type: { type: "string" }, text: { type: "string" } },
  required: ["type", "text"],
} as const;

const rebuttalBlockJsonSchema = {
  type: "object",
  properties: {
    flowTarget: { type: "string" },
    responses: { type: "array", items: rebuttalResponseJsonSchema },
    evidence: { type: "string" },
  },
  required: ["flowTarget", "responses", "evidence"],
} as const;

const extensionJsonSchema = {
  type: "object",
  properties: { argument: { type: "string" }, why: { type: "string" } },
  required: ["argument", "why"],
} as const;

const voterJsonSchema = {
  type: "object",
  properties: { title: { type: "string" }, why: { type: "string" } },
  required: ["title", "why"],
} as const;

export const roundJsonSchema = {
  type: "object",
  properties: {
    speechName: { type: "string" },
    overview: { type: "string" },
    cxThreads: { type: "array", items: cxThreadJsonSchema },
    rebuttals: { type: "array", items: rebuttalBlockJsonSchema },
    extensions: { type: "array", items: extensionJsonSchema },
    closing: { type: "string" },
    voters: { type: "array", items: voterJsonSchema },
  },
  required: [
    "speechName",
    "overview",
    "cxThreads",
    "rebuttals",
    "extensions",
    "closing",
    "voters",
  ],
} as const;

const zCxThread = z.object({
  goal: z.string().catch(""),
  questions: z.array(z.string()).catch([]),
  targetConcession: z.string().catch(""),
});
const zRebuttalResponse = z.object({
  type: z.string().catch(""),
  text: z.string().catch(""),
});
const zRebuttalBlock = z.object({
  flowTarget: z.string().catch(""),
  responses: z.array(zRebuttalResponse).catch([]),
  evidence: z.string().catch(""),
});
const zExtension = z.object({
  argument: z.string().catch(""),
  why: z.string().catch(""),
});
const zVoter = z.object({
  title: z.string().catch(""),
  why: z.string().catch(""),
});
export const zRoundPayload = z.object({
  speechName: z.string().catch(""),
  overview: z.string().catch(""),
  cxThreads: z.array(zCxThread).catch([]),
  rebuttals: z.array(zRebuttalBlock).catch([]),
  extensions: z.array(zExtension).catch([]),
  closing: z.string().catch(""),
  voters: z.array(zVoter).catch([]),
});

export type RawRoundPayload = z.infer<typeof zRoundPayload>;
