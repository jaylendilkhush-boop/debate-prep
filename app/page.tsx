"use client";

import { useEffect, useState } from "react";
import type { ActiveResult, AppMode, LibraryItem } from "@/lib/types";
import {
  getApiKey,
  setApiKey as persistKey,
  loadLibrary,
  saveLibraryItem,
  deleteLibraryItem,
} from "@/lib/storage";
import { newId } from "@/lib/transform";
import { SettingsPanel } from "@/components/SettingsPanel";
import { RulesPanel } from "@/components/RulesPanel";
import { Timer } from "@/components/Timer";
import { ResultPanel } from "@/components/ResultPanel";
import { Library } from "@/components/Library";
import { Spinner } from "@/components/ui";
import {
  CaseForm,
  CardsForm,
  LinkForm,
  DocForm,
  type FormProps,
} from "@/components/forms";
import { RoundAssistant } from "@/components/RoundAssistant";

const MODES: { id: AppMode; label: string; blurb: string }[] = [
  { id: "case", label: "Topic → Case", blurb: "Write a full LD case for a resolution." },
  { id: "cards", label: "Question → Cards", blurb: "Search the web and cut cited cards." },
  { id: "link", label: "Link → Cards", blurb: "Cut cards from a specific article." },
  { id: "doc", label: "Doc → Case", blurb: "Assemble a case from your card file." },
  { id: "round", label: "⚔ Round", blurb: "Prep cross-ex, rebuttals & a closing against your opponent's case." },
];

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [apiKey, setKey] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [mode, setMode] = useState<AppMode>("case");

  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ActiveResult | null>(null);
  const [saved, setSaved] = useState(false);

  const [library, setLibrary] = useState<LibraryItem[]>([]);

  useEffect(() => {
    setMounted(true);
    setKey(getApiKey());
    setLibrary(loadLibrary());
  }, []);

  const hasKey = apiKey.trim().length > 0;

  const formProps: FormProps = {
    disabled: !hasKey,
    busy: busyMsg !== null,
    onBusy: setBusyMsg,
    onError: setError,
    onResult: (r) => {
      setResult(r);
      setSaved(false);
      setError(null);
    },
  };

  const saveCurrent = () => {
    if (!result) return;
    const item: LibraryItem =
      result.kind === "case"
        ? { kind: "case", id: result.data.id, createdAt: Date.now(), data: result.data }
        : {
            kind: "cards",
            id: newId(),
            createdAt: Date.now(),
            title: result.title,
            data: result.data,
          };
    setLibrary(saveLibraryItem(item));
    setSaved(true);
  };

  const openItem = (item: LibraryItem) => {
    setResult(
      item.kind === "case"
        ? { kind: "case", data: item.data }
        : { kind: "cards", title: item.title, data: item.data },
    );
    setSaved(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveKey = (k: string) => {
    persistKey(k);
    setKey(k);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Debate Prep
          </h1>
          <p className="mt-1 text-sm text-ink/60">
            Lincoln-Douglas cases & evidence cards — from a topic, a question, a
            link, or a document.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setRulesOpen(true)}
            className="rounded-md border border-ink/20 bg-white/60 px-3 py-1.5 text-sm font-semibold text-ink hover:bg-white"
          >
            📖 LD Rules
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="rounded-md border border-ink/20 bg-white/60 px-3 py-1.5 text-sm font-semibold text-ink hover:bg-white"
          >
            ⚙ {hasKey ? "Settings" : "Add API key"}
          </button>
        </div>
      </header>

      {mounted && !hasKey ? (
        <div className="mb-5 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-ink/80">
          Add your Gemini API key to start.{" "}
          <button
            onClick={() => setSettingsOpen(true)}
            className="font-semibold text-aff underline"
          >
            Open settings
          </button>
        </div>
      ) : null}

      {/* Mode tabs */}
      <nav className="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              mode === m.id
                ? "bg-ink text-parchment"
                : "border border-ink/15 bg-white/50 text-ink/70 hover:bg-white"
            }`}
          >
            {m.label}
          </button>
        ))}
      </nav>
      <p className="mb-4 text-xs text-ink/50">
        {MODES.find((m) => m.id === mode)?.blurb}
      </p>

      {/* Active form */}
      <section className="rounded-xl border border-ink/15 bg-parchment/70 p-5 shadow-sm">
        {mode === "case" ? <CaseForm {...formProps} /> : null}
        {mode === "cards" ? <CardsForm {...formProps} /> : null}
        {mode === "link" ? <LinkForm {...formProps} /> : null}
        {mode === "doc" ? <DocForm {...formProps} /> : null}
        {mode === "round" ? <RoundAssistant disabled={!hasKey} /> : null}
      </section>

      {/* Status */}
      {busyMsg ? (
        <div className="mt-4">
          <Spinner label={busyMsg} />
        </div>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-md bg-neg/10 px-3 py-2 text-sm text-neg">
          {error}
        </p>
      ) : null}

      {/* Result */}
      {result ? (
        <div className="mt-6">
          <ResultPanel result={result} onSave={saveCurrent} saved={saved} />
        </div>
      ) : null}

      {/* Library */}
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-bold text-ink">Saved</h2>
        {mounted ? (
          <Library
            items={library}
            onOpen={openItem}
            onDelete={(id) => setLibrary(deleteLibraryItem(id))}
          />
        ) : null}
      </section>

      <footer className="mt-12 border-t border-ink/10 pt-4 text-xs text-ink/40">
        Cards and cases are AI-generated. Always verify evidence against the
        original source before competition.
      </footer>

      {settingsOpen ? (
        <SettingsPanel
          initialKey={apiKey}
          onSave={saveKey}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}

      {rulesOpen ? <RulesPanel onClose={() => setRulesOpen(false)} /> : null}

      {mounted ? <Timer /> : null}
    </main>
  );
}
