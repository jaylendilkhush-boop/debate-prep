"use client";

import { LD_SEQUENCE, LD_PREP_SECONDS, LD_RULES } from "@/lib/ld";
import { formatClock } from "@/lib/timing";

export function RulesPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 pt-16">
      <div className="w-full max-w-2xl rounded-xl border border-ink/15 bg-parchment p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Lincoln-Douglas rules & times</h2>
          <button
            onClick={onClose}
            className="text-ink/50 hover:text-ink"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Speech order / time limits */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink/15 text-xs uppercase tracking-wide text-ink/50">
                <th className="py-1.5 pr-2 font-semibold">#</th>
                <th className="py-1.5 pr-2 font-semibold">Speech</th>
                <th className="py-1.5 pr-2 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody>
              {LD_SEQUENCE.map((s, i) => {
                const color =
                  s.side === "AFF"
                    ? "text-aff"
                    : s.side === "NEG"
                      ? "text-neg"
                      : "text-ink/50";
                return (
                  <tr key={`${s.key}-${i}`} className="border-b border-ink/10 align-top">
                    <td className="py-1.5 pr-2 text-ink/40">{i + 1}</td>
                    <td className="py-1.5 pr-2">
                      <span className={`font-bold ${color}`}>{s.key}</span>{" "}
                      <span className="text-ink/70">— {s.name}</span>
                      <span className="block text-xs text-ink/50">{s.note}</span>
                    </td>
                    <td className="whitespace-nowrap py-1.5 pr-2 font-mono tabular-nums text-ink">
                      {formatClock(s.seconds)}
                    </td>
                  </tr>
                );
              })}
              <tr>
                <td />
                <td className="py-1.5 pr-2 text-ink/70">
                  <span className="font-bold text-ink">Prep time</span> — per debater,
                  used between speeches
                </td>
                <td className="whitespace-nowrap py-1.5 pr-2 font-mono tabular-nums text-ink">
                  {formatClock(LD_PREP_SECONDS)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Standing rules */}
        <div className="mt-5 space-y-4">
          {LD_RULES.map((section) => (
            <div key={section.heading}>
              <h3 className="text-sm font-bold text-ink">{section.heading}</h3>
              <ul className="mt-1 ml-5 list-disc space-y-1 text-sm text-ink/75">
                {section.points.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-5 border-t border-ink/10 pt-3 text-xs text-ink/45">
          Times follow the NSDA national standard. State associations and other
          leagues (UIL, NCFL, etc.) may differ — most often on prep time
          (commonly 3:00–4:00). Check your tournament's invitation.
        </p>
      </div>
    </div>
  );
}
