"use client";

import type { LibraryItem } from "@/lib/types";

export function Library({
  items,
  onOpen,
  onDelete,
}: {
  items: LibraryItem[];
  onOpen: (item: LibraryItem) => void;
  onDelete: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-ink/50">
        Nothing saved yet. Generate a case or some cards, then hit ★ Save.
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {items.map((item) => {
        const label =
          item.kind === "case"
            ? `${item.data.side} · ${item.data.topic}`
            : item.title;
        const meta =
          item.kind === "case"
            ? `Case · ${item.data.contentions.length} contentions`
            : `${item.data.length} cards`;
        return (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-md border border-ink/12 bg-white/60 px-3 py-2"
          >
            <button
              onClick={() => onOpen(item)}
              className="min-w-0 flex-1 text-left"
            >
              <span className="block truncate text-sm font-semibold text-ink">
                {label}
              </span>
              <span className="block text-xs text-ink/50">{meta}</span>
            </button>
            <button
              onClick={() => onDelete(item.id)}
              title="Delete"
              className="shrink-0 text-xs text-ink/40 hover:text-neg"
            >
              delete
            </button>
          </li>
        );
      })}
    </ul>
  );
}
