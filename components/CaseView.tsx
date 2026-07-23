"use client";

import type { DebateCase } from "@/lib/types";
import {
  spokenWordsInCase,
  secondsForWords,
  formatClock,
  WPM,
} from "@/lib/timing";
import { CardView } from "./CardView";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="mb-2 border-b border-ink/15 pb-1 text-lg font-bold text-ink">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="ml-5 list-disc space-y-1 text-sm text-ink/80">
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}

export function CaseView({ data }: { data: DebateCase }) {
  const sideColor = data.side === "AFF" ? "text-aff" : "text-neg";
  const words = spokenWordsInCase(data);
  const readSeconds = secondsForWords(words);
  return (
    <div>
      <div className="text-center">
        <h2 className={`text-2xl font-extrabold ${sideColor}`}>
          {data.side === "AFF" ? "Affirmative" : "Negative"} Case
        </h2>
        <p className="mt-1 text-sm italic text-ink/60">{data.topic}</p>
        <p className="mt-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/60 px-3 py-1 text-xs font-medium text-ink/70"
            title={`Estimated read-aloud time at ${WPM} words per minute`}
          >
            ⏱ ≈ {formatClock(readSeconds)} to read aloud
            <span className="text-ink/40">· {words} words @ {WPM} wpm</span>
          </span>
        </p>
      </div>

      <Block title="Framework">
        <p className="text-sm">
          <span className="font-bold">Value:</span> {data.value}
        </p>
        {data.valueJustification ? (
          <p className="mt-1 text-sm text-ink/70">{data.valueJustification}</p>
        ) : null}
        <p className="mt-3 text-sm">
          <span className="font-bold">Criterion:</span> {data.criterion}
        </p>
        {data.criterionJustification ? (
          <p className="mt-1 text-sm text-ink/70">
            {data.criterionJustification}
          </p>
        ) : null}
      </Block>

      {data.observations && data.observations.length ? (
        <Block title="Observations">
          <Bullets items={data.observations} />
        </Block>
      ) : null}

      {data.contentions.map((c) => (
        <Block key={c.number} title={`Contention ${c.number}: ${c.title}`}>
          {c.thesis ? <p className="mb-2 text-sm">{c.thesis}</p> : null}
          {c.analytics.length ? (
            <div className="mb-3">
              <Bullets items={c.analytics} />
            </div>
          ) : null}
          {c.cards.length ? (
            <div className="space-y-2">
              {c.cards.map((card) => (
                <CardView key={card.id} card={card} />
              ))}
            </div>
          ) : (
            <p className="text-xs italic text-ink/40">
              No cards — argued as analytics. Add evidence before round.
            </p>
          )}
        </Block>
      ))}

      {data.underview && data.underview.length ? (
        <Block title="Underview">
          <Bullets items={data.underview} />
        </Block>
      ) : null}
    </div>
  );
}
