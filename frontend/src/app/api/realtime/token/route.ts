import { createHash } from "node:crypto";

export const runtime = "nodejs";

/** A dropped connection should not end the attempt: try twice, 8 seconds each. */
async function fetchWithRetry(url: string, init: RequestInit) {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(8_000) });
  } catch {
    return fetch(url, { ...init, signal: AbortSignal.timeout(8_000) });
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Voice needs an OpenAI key, which this deployment does not have. Use the Course panel to ask questions about the course in text." },
      { status: 503 },
    );
  }

  let sessionId = "anonymous";
  try {
    const body = (await request.json()) as { sessionId?: unknown };
    if (typeof body.sessionId === "string" && body.sessionId.length <= 128) {
      sessionId = body.sessionId;
    }
  } catch {
    // A missing body is valid; the request still receives an anonymous safety identifier.
  }

  const safetyIdentifier = createHash("sha256").update(sessionId).digest("hex");

  try {
    const response = await fetchWithRetry("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "OpenAI-Safety-Identifier": safetyIdentifier,
      },
      body: JSON.stringify({
        session: {
          type: "realtime",
          model: "gpt-realtime-2.1-mini",
          audio: {
            // The app asks for each reply itself (so the board picture goes in first). Saying so
            // here, when the session is created, means the server never replies on its own in
            // the moment before the browser's own settings arrive, which made it answer twice.
            input: { turn_detection: { type: "semantic_vad", eagerness: "medium", create_response: false, interrupt_response: true } },
            output: { voice: "marin" },
          },
        },
      }),
    });

    const payload = (await response.json()) as {
      value?: string;
      expires_at?: number;
      error?: { message?: string };
    };

    if (!response.ok || !payload.value) {
      return Response.json(
        { error: payload.error?.message ?? "OpenAI could not create a Realtime session." },
        { status: response.status || 502 },
      );
    }

    return Response.json(
      { value: payload.value, expiresAt: payload.expires_at ?? null },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Could not reach OpenAI to start the voice session. Check your connection and press the microphone again." },
      { status: 502 },
    );
  }
}