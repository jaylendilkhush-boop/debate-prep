# Debate Prep

An AI case-and-card generator for **Lincoln-Douglas (LD)** debate, built with Next.js + the Gemini API.

## What it does

Four modes, all powered by Gemini (`gemini-2.5-pro`):

1. **Topic → Case** — enter a resolution; get a full LD case (Value, Criterion, contentions, underview) for Affirmative or Negative.
2. **Question → Cards** — type a research question; the app uses Gemini's **Google Search grounding** to find real, citable sources and cut evidence cards from them.
3. **Link → Cards** — paste an article URL; the app fetches it and cuts cards from the actual source text.
4. **Document → Case** — upload a PDF/DOCX/TXT full of cards; the app assembles them into a coherent case.

Cases and cards render in debate format (bold tags, citation lines, highlighted "read" text) and export to **Word (.docx)** and **PDF**. Saved work persists in your browser.

### Round-aware tools

- **Time-based length targeting** — every generator takes a *target speaking length* (min:sec). At an assumed **220 wpm** (a brisk competitive read), that becomes a read-aloud word budget the model fills without running over, so a case or card set fits your speech time. Case presets are keyed to the real LD speeches (AC 6:00, NC 7:00, 1AR 4:00, 2AR 3:00). Every result shows its estimated read-aloud time.
- **LD rules & times** — a **📖 LD Rules** reference (speech order, time limits, prep time, and the standing rules) is built in, and the format is folded into the generation prompts so cases are written to fit real speech times.
- **Round timer** — a floating **⏱ timer** with one-tap presets for all seven LD speeches plus separate AFF/NEG prep-time clocks, with a beep at zero.

> ⚠️ **Evidence integrity:** AI-generated cards must always be verified against the original source before competition. Question→cards and link→cards are grounded in real source text; topic→case cards still need a human evidence check.

## Setup

```bash
npm install
npm run dev      # http://localhost:3000
```

Open the app, click **⚙ Add API key**, and paste a Gemini API key from
[aistudio.google.com](https://aistudio.google.com/apikey). The key is stored only in
your browser's `localStorage` and sent with each request via the `x-gemini-key` header — it is
never bundled or persisted on the server.

```bash
npm run build    # production build
npm start        # serve the production build
```

## Architecture

- **`app/api/*`** — route handlers (Node runtime):
  - `case`, `assemble` — structured case generation (`responseSchema` + Zod validation)
  - `cards` — grounded cards from source text, or Google-Search-grounded cards from a question
  - `extract-link` — fetch + Readability article extraction
  - `parse-doc` — PDF (`pdf-parse`) / DOCX (`mammoth`) / text parsing
  - `export` — `.docx` (`docx`) and `.pdf` (`pdfkit`) generation
- **`lib/*`** — types, Zod + JSON schemas, prompts (with LD expertise + anti-fabrication rules + the time-based length target), the per-request Gemini client, document/link parsing, exporters, a shared highlight segmenter, `timing.ts` (220-wpm word/second math) and `ld.ts` (the LD format reference).
- **`components/*`** — the four forms, card/case views, settings, result panel, the saved library, the round `Timer`, and the `RulesPanel`.
