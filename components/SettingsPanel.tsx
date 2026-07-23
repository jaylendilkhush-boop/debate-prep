"use client";

import { useState } from "react";
import { Button, Field, inputClass } from "./ui";

export function SettingsPanel({
  initialKey,
  onSave,
  onClose,
}: {
  initialKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}) {
  const [key, setKey] = useState(initialKey);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 p-4 pt-24">
      <div className="w-full max-w-lg rounded-xl border border-ink/15 bg-parchment p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Settings</h2>
          <button
            onClick={onClose}
            className="text-ink/50 hover:text-ink"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mt-4">
          <Field
            label="Gemini API key"
            hint="Stored only in this browser (localStorage) and sent with each request. Never uploaded anywhere else."
          >
            <input
              type="password"
              className={inputClass}
              value={key}
              placeholder="AIza..."
              onChange={(e) => setKey(e.target.value)}
              autoComplete="off"
            />
          </Field>
          <p className="mt-2 text-xs text-ink/50">
            Get a key at{" "}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-aff underline"
            >
              aistudio.google.com
            </a>
            .
          </p>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSave(key.trim());
              onClose();
            }}
          >
            Save key
          </Button>
        </div>
      </div>
    </div>
  );
}
