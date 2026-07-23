import { MissingKeyError } from "./gemini";

export function fail(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}

/** Map thrown errors (key missing, Gemini API, validation) to JSON responses. */
export function handleError(e: unknown): Response {
  if (e instanceof MissingKeyError) return fail(e.message, 401);

  const err = e as { status?: number; message?: string; name?: string };
  const message = err?.message || "Something went wrong.";

  // GenAI SDK errors carry an HTTP status.
  if (typeof err?.status === "number" && err.status >= 400 && err.status < 600) {
    const friendly =
      err.status === 401 || err.status === 403
        ? "Your Gemini API key was rejected. Check it in Settings."
        : message;
    return fail(friendly, err.status);
  }
  return fail(message, 500);
}
