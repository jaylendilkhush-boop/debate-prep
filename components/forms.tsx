"use client";

import { useState } from "react";
import type { ActiveResult, ExtractedSource, Side } from "@/lib/types";
import {
  generateCase,
  generateCardsFromQuestion,
  generateCardsFromSource,
  extractLink,
  parseDoc,
  assembleCase,
} from "@/lib/api";
import { WPM } from "@/lib/timing";
import {
  Button,
  Field,
  inputClass,
  SideToggle,
  CountSelect,
  TimeBudgetField,
  Spinner,
} from "./ui";

/** Quick-pick length targets keyed to the LD constructive/rebuttal times. */
const CASE_PRESETS = [
  { label: "AC 6:00", seconds: 360 },
  { label: "NC 7:00", seconds: 420 },
  { label: "1AR 4:00", seconds: 240 },
  { label: "2AR 3:00", seconds: 180 },
  { label: "No limit", seconds: 0 },
];

const CARD_PRESETS = [
  { label: "0:30", seconds: 30 },
  { label: "1:00", seconds: 60 },
  { label: "1:30", seconds: 90 },
  { label: "2:00", seconds: 120 },
  { label: "No limit", seconds: 0 },
];

export interface FormProps {
  disabled: boolean;
  busy: boolean;
  onBusy: (msg: string | null) => void;
  onResult: (r: ActiveResult) => void;
  onError: (msg: string | null) => void;
}

function run(
  props: FormProps,
  msg: string,
  fn: () => Promise<ActiveResult>,
): void {
  props.onError(null);
  props.onBusy(msg);
  fn()
    .then(props.onResult)
    .catch((e) => props.onError(e instanceof Error ? e.message : "Failed."))
    .finally(() => props.onBusy(null));
}

/* ---------------- Topic -> Case ---------------- */
export function CaseForm(props: FormProps) {
  const [topic, setTopic] = useState("");
  const [side, setSide] = useState<Side>("AFF");
  const [targetSeconds, setTargetSeconds] = useState(360);
  return (
    <div className="space-y-3">
      <Field
        label="Resolution / topic"
        hint="Paste the LD resolution or describe the topic."
      >
        <textarea
          className={inputClass}
          rows={2}
          value={topic}
          placeholder="Resolved: Justice requires open borders for refugees."
          onChange={(e) => setTopic(e.target.value)}
        />
      </Field>
      <SideToggle side={side} onChange={setSide} />
      <TimeBudgetField
        label="Target speech length"
        hint={`How long the case should take to read aloud at ${WPM} wpm, so you don't run over time.`}
        seconds={targetSeconds}
        onChange={setTargetSeconds}
        presets={CASE_PRESETS}
      />
      <Button
        disabled={props.disabled || props.busy || !topic.trim()}
        onClick={() =>
          run(props, "Writing the case…", async () => {
            const { case: c } = await generateCase(topic, side, targetSeconds);
            return { kind: "case", data: c };
          })
        }
      >
        Generate {side} case
      </Button>
    </div>
  );
}

/* ---------------- Question -> Cards ---------------- */
export function CardsForm(props: FormProps) {
  const [question, setQuestion] = useState("");
  const [count, setCount] = useState(4);
  const [targetSeconds, setTargetSeconds] = useState(0);
  return (
    <div className="space-y-3">
      <Field
        label="Research question / claim"
        hint="The app searches the web for real sources and cuts cards from them."
      >
        <textarea
          className={inputClass}
          rows={2}
          value={question}
          placeholder="Open borders increase economic growth in host countries."
          onChange={(e) => setQuestion(e.target.value)}
        />
      </Field>
      <Field label="How many cards">
        <CountSelect value={count} onChange={setCount} />
      </Field>
      <TimeBudgetField
        label="Target read time (optional)"
        hint={`Total time to read all the cards aloud at ${WPM} wpm. Leave at 0 for full length.`}
        seconds={targetSeconds}
        onChange={setTargetSeconds}
        presets={CARD_PRESETS}
      />
      <Button
        disabled={props.disabled || props.busy || !question.trim()}
        onClick={() =>
          run(props, "Searching the web & cutting cards…", async () => {
            const { cards } = await generateCardsFromQuestion(
              question,
              count,
              targetSeconds,
            );
            return {
              kind: "cards",
              title: `Cards — ${question.slice(0, 60)}`,
              data: cards,
            };
          })
        }
      >
        Find & cut cards
      </Button>
    </div>
  );
}

/* ---------------- Link -> Cards ---------------- */
export function LinkForm(props: FormProps) {
  const [url, setUrl] = useState("");
  const [instruction, setInstruction] = useState("");
  const [count, setCount] = useState(4);
  const [targetSeconds, setTargetSeconds] = useState(0);
  const [source, setSource] = useState<ExtractedSource | null>(null);
  const [fetching, setFetching] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const fetchPage = async () => {
    setLocalError(null);
    setFetching(true);
    setSource(null);
    try {
      const { source: s } = await extractLink(url);
      setSource(s);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Couldn't fetch.");
    } finally {
      setFetching(false);
    }
  };

  return (
    <div className="space-y-3">
      <Field label="Article URL" hint="Paste a link to an article or study.">
        <div className="flex gap-2">
          <input
            className={inputClass}
            value={url}
            placeholder="https://…"
            onChange={(e) => setUrl(e.target.value)}
          />
          <Button
            variant="ghost"
            disabled={fetching || !url.trim()}
            onClick={fetchPage}
          >
            {fetching ? "…" : "Fetch"}
          </Button>
        </div>
      </Field>

      {localError ? (
        <p className="rounded-md bg-neg/10 px-3 py-2 text-sm text-neg">
          {localError}
        </p>
      ) : null}

      {source ? (
        <div className="rounded-md border border-aff/30 bg-aff/5 px-3 py-2 text-sm">
          <span className="font-semibold text-ink">Fetched:</span> {source.title}
          {source.byline ? (
            <span className="text-ink/50"> · {source.byline}</span>
          ) : null}
          <span className="block text-xs text-ink/50">
            ~{source.text.length.toLocaleString()} characters extracted
          </span>
        </div>
      ) : null}

      <Field
        label="What should the cards argue? (optional)"
        hint="Steer which parts of the article get cut. Leave blank for the strongest cards overall."
      >
        <input
          className={inputClass}
          value={instruction}
          placeholder="e.g. economic benefits of immigration"
          onChange={(e) => setInstruction(e.target.value)}
        />
      </Field>
      <Field label="How many cards">
        <CountSelect value={count} onChange={setCount} />
      </Field>
      <TimeBudgetField
        label="Target read time (optional)"
        hint={`Total time to read all the cards aloud at ${WPM} wpm. Leave at 0 for full length.`}
        seconds={targetSeconds}
        onChange={setTargetSeconds}
        presets={CARD_PRESETS}
      />
      <Button
        disabled={props.disabled || props.busy || !source}
        onClick={() =>
          run(props, "Cutting cards from the article…", async () => {
            const { cards } = await generateCardsFromSource(
              instruction || "the strongest arguments in this article",
              source!.text,
              count,
              targetSeconds,
            );
            return {
              kind: "cards",
              title: `Cards — ${source!.title}`,
              data: cards,
            };
          })
        }
      >
        Cut cards from article
      </Button>
    </div>
  );
}

/* ---------------- Document -> Case ---------------- */
export function DocForm(props: FormProps) {
  const [filename, setFilename] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("");
  const [side, setSide] = useState<Side>("AFF");
  const [targetSeconds, setTargetSeconds] = useState(0);
  const [parsing, setParsing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setLocalError(null);
    setParsing(true);
    setText("");
    setFilename(null);
    try {
      const { text: t, filename: fn } = await parseDoc(file);
      setText(t);
      setFilename(fn);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Couldn't read that file.");
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="space-y-3">
      <Field
        label="Upload a card file"
        hint="A PDF, DOCX, or text file containing existing cards / evidence."
      >
        <input
          type="file"
          accept=".pdf,.docx,.txt,.md"
          className="block w-full text-sm text-ink/80 file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-amber-700"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </Field>

      {parsing ? <Spinner label="Reading document…" /> : null}
      {localError ? (
        <p className="rounded-md bg-neg/10 px-3 py-2 text-sm text-neg">
          {localError}
        </p>
      ) : null}
      {filename ? (
        <div className="rounded-md border border-aff/30 bg-aff/5 px-3 py-2 text-sm">
          <span className="font-semibold text-ink">Parsed:</span> {filename}
          <span className="block text-xs text-ink/50">
            ~{text.length.toLocaleString()} characters of card text
          </span>
        </div>
      ) : null}

      <Field
        label="Resolution / topic"
        hint="The case will be assembled around this, using only your uploaded cards."
      >
        <textarea
          className={inputClass}
          rows={2}
          value={topic}
          placeholder="Resolved: …"
          onChange={(e) => setTopic(e.target.value)}
        />
      </Field>
      <SideToggle side={side} onChange={setSide} />
      <TimeBudgetField
        label="Target speech length (optional)"
        hint={`How long the assembled case should take to read aloud at ${WPM} wpm. Leave at 0 for full length.`}
        seconds={targetSeconds}
        onChange={setTargetSeconds}
        presets={CASE_PRESETS}
      />
      <Button
        disabled={props.disabled || props.busy || !text || !topic.trim()}
        onClick={() =>
          run(props, "Assembling the case from your cards…", async () => {
            const { case: c } = await assembleCase(topic, side, text, targetSeconds);
            return { kind: "case", data: c };
          })
        }
      >
        Assemble {side} case
      </Button>
    </div>
  );
}
