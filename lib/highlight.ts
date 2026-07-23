// Split a card body into "hot" (read-aloud, highlighted) and plain segments.
// Shared by the on-screen CardView and both file exporters so they always
// agree on what gets bolded/underlined.

export interface BodySegment {
  text: string;
  hot: boolean;
}

export function segmentBody(body: string, highlights: string[]): BodySegment[] {
  if (!body) return [];
  const hot = new Array(body.length).fill(false);

  for (const h of highlights) {
    if (!h) continue;
    let from = 0;
    while (from <= body.length - h.length) {
      const idx = body.indexOf(h, from);
      if (idx === -1) break;
      for (let i = idx; i < idx + h.length; i++) hot[i] = true;
      from = idx + h.length;
    }
  }

  const segments: BodySegment[] = [];
  let start = 0;
  for (let i = 1; i <= body.length; i++) {
    if (i === body.length || hot[i] !== hot[start]) {
      segments.push({ text: body.slice(start, i), hot: hot[start] });
      start = i;
    }
  }
  return segments;
}
