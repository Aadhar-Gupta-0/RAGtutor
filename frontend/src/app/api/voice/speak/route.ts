import { generate, geminiKey, SPEECH_MODEL } from "@/lib/gemini-server";

// Narration for the Board in a natural voice.
// OpenAI speech is used when there is an OpenAI key; otherwise Gemini speech. A free
// Gemini key allows only a few speech requests a minute, far fewer than a lesson needs,
// so OpenAI comes first. With neither key this answers 501 and the browser falls back
// to the best voice installed on the student's device.

export const runtime = "nodejs";
export const maxDuration = 60;

const OPENAI_VOICE = process.env.BOARD_VOICE ?? "sage";
const GEMINI_VOICE = process.env.BOARD_GEMINI_VOICE ?? "Sulafat";
// Sent as a separate field, never as part of the text, so it is not read aloud.
const STYLE =
  "A warm, unhurried maths teacher talking to one student at a chalkboard. " +
  "Conversational, with natural pauses; a little slower on formulas.";

/** Gemini returns raw 16-bit PCM; browsers need a WAV header to play it. */
function wav(pcm: Buffer, sampleRate: number) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

const audio = (body: BodyInit, type: string) =>
  new Response(body, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600" } });

async function withOpenAI(text: string, apiKey: string): Promise<Response | null> {
  const upstream = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: OPENAI_VOICE, input: text, instructions: STYLE, response_format: "mp3" }),
    signal: AbortSignal.timeout(40_000),
  });
  if (!upstream.ok) {
    console.warn(`Board voice: OpenAI speech answered ${upstream.status}.`);
    return null;
  }
  return audio(await upstream.arrayBuffer(), "audio/mpeg");
}

async function withGemini(text: string): Promise<Response | null> {
  const result = await generate(SPEECH_MODEL, {
    // Only the line itself: this model reads aloud everything it is sent, directions included.
    contents: [{ parts: [{ text }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: GEMINI_VOICE } } },
    },
  }, 40_000);
  const clip = result.parts.find((part) => part.inlineData)?.inlineData;
  if (!result.ok || !clip) {
    console.warn(`Board voice: Gemini speech answered ${result.status}. ${result.error ?? ""}`.trim());
    return null;
  }
  const rate = Number(clip.mimeType.match(/rate=(\d+)/)?.[1] ?? 24_000);
  return audio(new Uint8Array(wav(Buffer.from(clip.data, "base64"), rate)), "audio/wav");
}

export async function POST(request: Request) {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (!openaiKey && !geminiKey()) return Response.json({ error: "No speech service is configured." }, { status: 501 });

  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    if (typeof body.text === "string") text = body.text.trim();
  } catch {
    // handled below
  }
  if (!text || text.length > 1500) {
    return Response.json({ error: "Send between 1 and 1500 characters of text." }, { status: 400 });
  }

  // Try each configured service in turn, so one being rate-limited does not silence the lesson.
  for (const speak of [openaiKey ? () => withOpenAI(text, openaiKey) : null, geminiKey() ? () => withGemini(text) : null]) {
    if (!speak) continue;
    try {
      const response = await speak();
      if (response) return response;
    } catch {
      // fall through to the next service
    }
  }
  return Response.json({ error: "The speech service could not narrate this step." }, { status: 502 });
}
