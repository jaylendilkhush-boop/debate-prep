"use client";

import React from "react";
import type { Side } from "@/lib/types";
import { WPM, wordsForSeconds, formatClock } from "@/lib/timing";

export function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled,
  title,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  title?: string;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
  const variants: Record<string, string> = {
    primary: "bg-accent text-white hover:bg-amber-700",
    ghost: "border border-ink/20 bg-white/60 text-ink hover:bg-white",
    danger: "border border-neg/40 text-neg hover:bg-neg/10",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink/70">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/20 border-t-accent" />
      {label}
    </span>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink/80">
        {label}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-ink/50">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-ink/20 bg-white/80 px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

export function SideToggle({
  side,
  onChange,
}: {
  side: Side;
  onChange: (s: Side) => void;
}) {
  const opt = (value: Side, label: string, color: string) => (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={`flex-1 rounded-md px-3 py-1.5 text-sm font-semibold transition ${
        side === value
          ? `${color} text-white`
          : "bg-white/60 text-ink/70 hover:bg-white"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="flex gap-1 rounded-lg border border-ink/15 bg-white/40 p-1">
      {opt("AFF", "Affirmative", "bg-aff")}
      {opt("NEG", "Negative", "bg-neg")}
    </div>
  );
}

/**
 * A speech-length target expressed as time. Emits total seconds (0 = no limit)
 * and shows the equivalent word budget at the assumed delivery rate, plus
 * optional quick-pick presets (e.g. the LD constructive times).
 */
export function TimeBudgetField({
  label,
  hint,
  seconds,
  onChange,
  presets,
}: {
  label: string;
  hint?: string;
  seconds: number;
  onChange: (totalSeconds: number) => void;
  presets?: { label: string; seconds: number }[];
}) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const words = wordsForSeconds(seconds);

  const setMins = (m: number) =>
    onChange(Math.max(0, Math.min(59, m)) * 60 + secs);
  const setSecs = (s: number) =>
    onChange(mins * 60 + Math.max(0, Math.min(59, s)));

  const numCls =
    "w-16 rounded-md border border-ink/20 bg-white/80 px-2 py-1.5 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min={0}
          max={59}
          value={mins}
          onChange={(e) => setMins(parseInt(e.target.value, 10) || 0)}
          className={numCls}
          aria-label="minutes"
        />
        <span className="text-sm text-ink/60">min</span>
        <input
          type="number"
          min={0}
          max={59}
          value={secs}
          onChange={(e) => setSecs(parseInt(e.target.value, 10) || 0)}
          className={numCls}
          aria-label="seconds"
        />
        <span className="text-sm text-ink/60">sec</span>
        <span className="text-xs text-ink/50">
          {seconds > 0
            ? `≈ ${words} words @ ${WPM} wpm`
            : "no limit — full length"}
        </span>
      </div>
      {presets && presets.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(p.seconds)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition ${
                seconds === p.seconds
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-ink/20 bg-white/60 text-ink/60 hover:bg-white"
              }`}
              title={p.seconds > 0 ? formatClock(p.seconds) : undefined}
            >
              {p.label}
            </button>
          ))}
        </div>
      ) : null}
    </Field>
  );
}

export function CountSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <select
      className={inputClass}
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value, 10))}
    >
      {[1, 2, 3, 4, 5, 6, 8].map((n) => (
        <option key={n} value={n}>
          {n} card{n > 1 ? "s" : ""}
        </option>
      ))}
    </select>
  );
}
