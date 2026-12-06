// Server-only helper for the Gemini API, used for the Board's narration voice.
// The key never leaves the server.

const BASE = "https://generativelanguage.googleapis.com/v1beta";

export const SPEECH_MODEL = process.env.GEMINI_SPEECH_MODEL ?? "gemini-3.8-flash-lite-tts";

export const geminiKey = () => process.env.GEMINI_API_KEY?.trim() || null;

type Part = { text?: string; inlineData?: { mimeType: string; data: string } };
export type GenerateResult = { ok: boolean; status: number; parts: Part[]; error: string | null };

/** One generateContent call. Returns the first candidate's parts. */
export async function generate(model: string, body: unknown, timeoutMs = 85_000): Promise<GenerateResult> {
  const key = geminiKey();
  if (!key) return { ok: false, status: 503, parts: [], error: "No Gemini key is configured." };
  const response = await fetch(`${BASE}/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    candidates?: Array<{ content?: { parts?: Part[] } }>;
    error?: { message?: string };
  };
  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  return { ok: response.ok && parts.length > 0, status: response.status || 502, parts, error: payload.error?.message ?? null };
}
