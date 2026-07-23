"use client";

import { useEffect, useRef, useState } from "react";
import { LD_SEQUENCE, LD_PREP_SECONDS } from "@/lib/ld";
import { formatClock } from "@/lib/timing";

/** Short beep via Web Audio (no asset, CSP-safe) when a clock hits zero. */
function beep() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 880;
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    osc.start(t);
    osc.stop(t + 0.72);
    osc.onended = () => ctx.close();
  } catch {
    /* audio unavailable — ignore */
  }
}

/** A drift-free countdown. `onZero` fires once when it reaches 0. */
function useCountdown(initial: number, onZero?: () => void) {
  const [remaining, setRemaining] = useState(initial);
  const [running, setRunning] = useState(false);
  const endRef = useRef(0);
  const zeroCb = useRef(onZero);
  zeroCb.current = onZero;

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + remaining * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        setRunning(false);
        zeroCb.current?.();
      }
    }, 200);
    return () => clearInterval(id);
    // Intentionally excludes `remaining`: we snapshot it when the clock starts
    // so ticking doesn't restart the interval.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return {
    remaining,
    running,
    start: () => remaining > 0 && setRunning(true),
    pause: () => setRunning(false),
    set: (v: number) => {
      setRunning(false);
      setRemaining(v);
    },
  };
}

function clockColor(remaining: number, running: boolean): string {
  if (remaining <= 0) return "text-neg";
  if (remaining <= 10) return running ? "text-neg" : "text-ink";
  if (remaining <= 30) return "text-accent";
  return "text-ink";
}

function PrepClock({ side }: { side: "AFF" | "NEG" }) {
  const c = useCountdown(LD_PREP_SECONDS, beep);
  const color = side === "AFF" ? "text-aff" : "text-neg";
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-ink/10 bg-white/60 px-2.5 py-1.5">
      <span className={`text-xs font-bold ${color}`}>{side} prep</span>
      <span className={`font-mono text-sm tabular-nums ${clockColor(c.remaining, c.running)}`}>
        {formatClock(c.remaining)}
      </span>
      <div className="flex gap-1">
        {c.running ? (
          <button
            onClick={c.pause}
            className="rounded bg-ink/10 px-1.5 py-0.5 text-[11px] font-semibold text-ink hover:bg-ink/20"
          >
            Pause
          </button>
        ) : (
          <button
            onClick={c.start}
            disabled={c.remaining <= 0}
            className="rounded bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-white hover:bg-amber-700 disabled:opacity-40"
          >
            Start
          </button>
        )}
        <button
          onClick={() => c.set(LD_PREP_SECONDS)}
          className="rounded border border-ink/15 px-1.5 py-0.5 text-[11px] font-semibold text-ink/60 hover:bg-white"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export function Timer() {
  const [open, setOpen] = useState(false);
  const [baseSeconds, setBaseSeconds] = useState(LD_SEQUENCE[0].seconds);
  const [activeKey, setActiveKey] = useState(LD_SEQUENCE[0].key);
  const main = useCountdown(LD_SEQUENCE[0].seconds, beep);

  const selectPreset = (key: string, seconds: number) => {
    setActiveKey(key);
    setBaseSeconds(seconds);
    main.set(seconds);
  };

  // Collapsed pill — shows the live clock if a speech is running.
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-ink/20 bg-parchment px-4 py-2 text-sm font-semibold text-ink shadow-lg hover:bg-white"
        title="Open the round timer"
      >
        <span>⏱</span>
        <span className={`font-mono tabular-nums ${clockColor(main.remaining, main.running)}`}>
          {main.running ? formatClock(main.remaining) : "Timer"}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[19rem] max-w-[calc(100vw-2rem)] rounded-xl border border-ink/20 bg-parchment p-4 shadow-2xl">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">Round timer</h3>
        <button
          onClick={() => setOpen(false)}
          className="text-ink/50 hover:text-ink"
          aria-label="Collapse timer"
        >
          ✕
        </button>
      </div>

      {/* Main speech clock */}
      <div className="rounded-lg border border-ink/10 bg-white/60 p-3 text-center">
        <div className={`font-mono text-4xl font-extrabold tabular-nums ${clockColor(main.remaining, main.running)}`}>
          {formatClock(main.remaining)}
        </div>
        <div className="mt-0.5 text-xs text-ink/50">
          {LD_SEQUENCE.find((s) => s.key === activeKey)?.name ?? "Custom"}
        </div>
        <div className="mt-2 flex justify-center gap-2">
          {main.running ? (
            <button
              onClick={main.pause}
              className="rounded-md bg-ink px-3 py-1 text-sm font-semibold text-parchment hover:bg-ink/80"
            >
              Pause
            </button>
          ) : (
            <button
              onClick={main.start}
              disabled={main.remaining <= 0}
              className="rounded-md bg-accent px-3 py-1 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-40"
            >
              Start
            </button>
          )}
          <button
            onClick={() => main.set(baseSeconds)}
            className="rounded-md border border-ink/20 px-3 py-1 text-sm font-semibold text-ink/70 hover:bg-white"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Speech presets */}
      <div className="mt-3">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink/40">
          Speeches
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {LD_SEQUENCE.map((s, i) => (
            <button
              key={`${s.key}-${i}`}
              onClick={() => selectPreset(s.key, s.seconds)}
              title={`${s.name} — ${formatClock(s.seconds)}`}
              className={`rounded-md border px-1.5 py-1 text-xs font-semibold transition ${
                activeKey === s.key && baseSeconds === s.seconds
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-ink/15 bg-white/60 text-ink/70 hover:bg-white"
              }`}
            >
              {s.key}
              <span className="block text-[10px] font-normal text-ink/40">
                {formatClock(s.seconds)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Prep clocks */}
      <div className="mt-3 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-ink/40">
          Prep time ({formatClock(LD_PREP_SECONDS)} each)
        </div>
        <PrepClock side="AFF" />
        <PrepClock side="NEG" />
      </div>
    </div>
  );
}
