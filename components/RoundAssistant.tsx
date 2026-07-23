"use client";

import { useState } from "react";
import type { RoundPlan, RoundTurn, Side } from "@/lib/types";
import { generateRoundPlan, parseDoc } from "@/lib/api";
import { newId } from "@/lib/transform";
import { Button, Spinner, SideToggle, inputClass } from "./ui";

const SH = "mb-1.5 text-xs font-bold uppercase tracking-wide text-ink/50";

/** A labelled text box that can be typed into or filled by uploading a file. */
function DocInput({
  label,
  hint,
  value,
  onChange,
  placeholder,
  rows = 5,
  disabled,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (t: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
}) {
  const [parsing, setParsing] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setErr(null);
    setParsing(true);
    try {
      const { text } = await parseDoc(file);
      onChange(text);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't read that file.");
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="block">
      {label ? (
        <span className="mb-1 block text-sm font-semibold text-ink/80">{label}</span>
      ) : null}
      <textarea
        className={inputClass}
        rows={rows}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="mt-1.5 flex items-center gap-2">
        <input
          type="file"
          accept=".pdf,.docx,.txt,.md"
          disabled={disabled}
          className="block text-xs text-ink/70 file:mr-2 file:rounded file:border-0 file:bg-accent file:px-2 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-amber-700"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {parsing ? <Spinner label="Reading…" /> : null}
      </div>
      {hint ? <span className="mt-1 block text-xs text-ink/50">{hint}</span> : null}
      {err ? <p className="mt-1 text-xs text-neg">{err}</p> : null}
    </div>
  );
}

function PlanView({ plan }: { plan: RoundPlan }) {
  return (
    <div className="space-y-4 rounded-xl border border-ink/15 bg-white/60 p-4 shadow-sm">
      <h3 className="text-lg font-extrabold text-ink">{plan.speechName || "Your speech"}</h3>
      {plan.overview ? (
        <p className="text-sm italic text-ink/70">{plan.overview}</p>
      ) : null}

      {plan.cxThreads?.length ? (
        <section>
          <h4 className={SH}>🎤 Cross-examination</h4>
          <div className="space-y-3">
            {plan.cxThreads.map((t, i) => (
              <div
                key={i}
                className="rounded-lg border border-ink/10 bg-parchment/60 p-3"
              >
                <p className="text-sm font-semibold text-ink">{t.goal}</p>
                <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm text-ink/80">
                  {t.questions.map((q, j) => (
                    <li key={j}>{q}</li>
                  ))}
                </ol>
                {t.targetConcession ? (
                  <p className="mt-1.5 text-xs font-medium text-aff">
                    → Get them to concede: {t.targetConcession}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {plan.rebuttals?.length ? (
        <section>
          <h4 className={SH}>⚔️ Rebuttals — line by line</h4>
          <div className="space-y-3">
            {plan.rebuttals.map((b, i) => (
              <div
                key={i}
                className="rounded-lg border border-ink/10 bg-parchment/60 p-3"
              >
                <p className="text-sm font-semibold text-neg">
                  They say: {b.flowTarget}
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {b.responses.map((r, j) => (
                    <li key={j} className="text-sm leading-snug text-ink/85">
                      {r.type ? (
                        <span className="mr-1.5 rounded bg-ink/10 px-1.5 py-0.5 text-xs font-semibold text-ink/70">
                          {r.type}
                        </span>
                      ) : null}
                      {r.text}
                    </li>
                  ))}
                </ul>
                {b.evidence ? (
                  <p className="mt-1.5 text-xs text-ink/60">📖 Read: {b.evidence}</p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {plan.extensions?.length ? (
        <section>
          <h4 className={SH}>⤴️ Extend from your case</h4>
          <ul className="space-y-1.5">
            {plan.extensions.map((e, i) => (
              <li key={i} className="text-sm text-ink/85">
                <span className="font-semibold text-ink">{e.argument}</span> — {e.why}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {plan.closing ? (
        <section>
          <h4 className={SH}>🏁 Closing</h4>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink/85">
            {plan.closing}
          </p>
        </section>
      ) : null}

      {plan.voters?.length ? (
        <section>
          <h4 className={SH}>🗳️ Vote on</h4>
          <ol className="list-decimal space-y-1.5 pl-5">
            {plan.voters.map((v, i) => (
              <li key={i} className="text-sm text-ink/85">
                <span className="font-semibold text-ink">{v.title}</span> — {v.why}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}

export function RoundAssistant({ disabled }: { disabled: boolean }) {
  const [side, setSide] = useState<Side>("AFF");
  const [myCase, setMyCase] = useState("");
  const [oppCase, setOppCase] = useState("");
  const [steps, setSteps] = useState<{ key: string; plan: RoundPlan }[]>([]);
  const [history, setHistory] = useState<RoundTurn[]>([]);
  const [nextFlow, setNextFlow] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openLabel = side === "AFF" ? "1AR" : "1NC rebuttal";
  const respondLabel = (isFinal: boolean) =>
    !isFinal ? "Next rebuttal" : side === "AFF" ? "2AR (closing)" : "NR (closing)";

  const runOpen = async () => {
    setError(null);
    setBusy("Reading both cases and prepping your rebuttal…");
    try {
      const { plan } = await generateRoundPlan({
        side,
        myCase,
        oppCase,
        history: [],
        phase: "open",
        isFinal: false,
        speechLabel: openLabel,
      });
      setSteps([{ key: newId(), plan }]);
      setHistory([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed.");
    } finally {
      setBusy(null);
    }
  };

  const runRespond = async (isFinal: boolean) => {
    if (!nextFlow.trim()) return;
    setError(null);
    setBusy(isFinal ? "Writing your closing…" : "Prepping your next rebuttal…");
    const turn: RoundTurn = {
      speaker: "opponent",
      label: `Opponent speech ${history.length + 1}`,
      text: nextFlow.trim(),
    };
    const newHistory = [...history, turn];
    try {
      const { plan } = await generateRoundPlan({
        side,
        myCase,
        oppCase,
        history: newHistory,
        phase: "respond",
        isFinal,
        speechLabel: respondLabel(isFinal),
      });
      setSteps((prev) => [...prev, { key: newId(), plan }]);
      setHistory(newHistory);
      setNextFlow("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed.");
    } finally {
      setBusy(null);
    }
  };

  const resetRound = () => {
    setSteps([]);
    setHistory([]);
    setNextFlow("");
    setError(null);
  };

  const started = steps.length > 0;

  return (
    <div className="space-y-4">
      <p className="text-xs text-ink/60">
        Feed in your case, your side, and your opponent&apos;s case, and get a
        cross-ex question chain, line-by-line rebuttals, and what to extend. After
        each opponent speech, paste their flow to get your next rebuttals — and
        your closing.
      </p>

      <div>
        <span className="mb-1 block text-sm font-semibold text-ink/80">
          Which side are you?
        </span>
        <SideToggle side={side} onChange={setSide} />
      </div>

      <DocInput
        label="Your case"
        hint="Paste your own case, or upload it (PDF / DOCX / TXT)."
        value={myCase}
        onChange={setMyCase}
        placeholder="Paste your case…"
        disabled={disabled}
      />
      <DocInput
        label="Opponent's case / flow"
        hint="Paste their case or your flow of it, or upload a file."
        value={oppCase}
        onChange={setOppCase}
        placeholder="Paste your opponent's case or flow…"
        disabled={disabled}
      />

      {!started ? (
        <Button
          disabled={disabled || busy !== null || !myCase.trim() || !oppCase.trim()}
          onClick={runOpen}
        >
          Prep my rebuttal &amp; cross-ex
        </Button>
      ) : (
        <div className="flex items-center gap-3">
          <span className="text-xs text-ink/50">
            Round in progress — {steps.length} speech{steps.length > 1 ? "es" : ""}{" "}
            planned.
          </span>
          <Button variant="ghost" onClick={resetRound} disabled={busy !== null}>
            Reset round
          </Button>
        </div>
      )}

      {busy ? <Spinner label={busy} /> : null}
      {error ? (
        <p className="rounded-md bg-neg/10 px-3 py-2 text-sm text-neg">{error}</p>
      ) : null}

      {steps.map((s) => (
        <PlanView key={s.key} plan={s.plan} />
      ))}

      {started ? (
        <div className="space-y-2 rounded-xl border border-ink/15 bg-parchment/60 p-4">
          <span className="block text-sm font-semibold text-ink/80">
            Opponent&apos;s next speech
          </span>
          <DocInput
            label=""
            value={nextFlow}
            onChange={setNextFlow}
            rows={4}
            placeholder="Paste your flow of their next speech (their 1AR / NR / rebuttal)…"
            disabled={disabled}
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              disabled={disabled || busy !== null || !nextFlow.trim()}
              onClick={() => runRespond(false)}
            >
              Generate my next rebuttal
            </Button>
            <Button
              variant="ghost"
              disabled={disabled || busy !== null || !nextFlow.trim()}
              onClick={() => runRespond(true)}
            >
              Write my closing speech
            </Button>
          </div>
        </div>
      ) : null}

      {disabled ? (
        <p className="text-xs text-ink/50">
          Add your Gemini API key to use the round assistant.
        </p>
      ) : null}
    </div>
  );
}
