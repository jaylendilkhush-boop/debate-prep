"use client";

import type { LibraryItem } from "./types";

const KEY_STORE = "debateprep:apiKey";
const LIB_STORE = "debateprep:library";

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(KEY_STORE) || "";
}

export function setApiKey(key: string): void {
  if (typeof window === "undefined") return;
  if (key) window.localStorage.setItem(KEY_STORE, key);
  else window.localStorage.removeItem(KEY_STORE);
}

export function loadLibrary(): LibraryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LIB_STORE);
    if (!raw) return [];
    const items = JSON.parse(raw) as LibraryItem[];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function writeLibrary(items: LibraryItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LIB_STORE, JSON.stringify(items));
}

export function saveLibraryItem(item: LibraryItem): LibraryItem[] {
  const items = loadLibrary();
  const next = [item, ...items.filter((i) => i.id !== item.id)];
  writeLibrary(next);
  return next;
}

export function deleteLibraryItem(id: string): LibraryItem[] {
  const next = loadLibrary().filter((i) => i.id !== id);
  writeLibrary(next);
  return next;
}
