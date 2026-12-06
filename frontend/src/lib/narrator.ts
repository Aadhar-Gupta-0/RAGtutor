"use client";

// Speaks the Board's narration. A natural voice from the server is used when one is
// configured (/api/voice/speak); otherwise the best voice installed on this device.

let serverVoice: boolean | null = null; // null until the first request tells us
const clips = new Map<string, Promise<string | null>>();

/** Fetch the audio for a line ahead of time so steps follow each other without a gap. */
export function preload(text: string): Promise<string | null> {
  if (!text || serverVoice === false) return Promise.resolve(null);
  let clip = clips.get(text);
  if (!clip) {
    clip = fetch("/api/voice/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    })
      .then(async (response) => {
        if (response.status === 501) { serverVoice = false; return null; }
        if (!response.ok) { clips.delete(text); return null; }
        serverVoice = true;
        return URL.createObjectURL(await response.blob());
      })
      .catch(() => { clips.delete(text); return null; });
    clips.set(text, clip);
  }
  return clip;
}

// Device voices, best first. "Natural", "Neural", "Premium" and "Enhanced" are the
// high-quality tiers on Edge, Chrome and Apple systems; the named ones are good defaults.
const GOOD = [
  /natural|neural/i, /premium|enhanced/i, /\b(ava|allison|samantha|serena|jamie|evan|zoe)\b/i,
  /google uk english female|google us english/i, /\b(aria|jenny|sonia|libby|guy)\b/i,
];

function deviceVoice(): SpeechSynthesisVoice | null {
  const english = (window.speechSynthesis?.getVoices() ?? []).filter((v) => v.lang.toLowerCase().startsWith("en"));
  for (const pattern of GOOD) {
    const match = english.find((v) => pattern.test(v.name));
    if (match) return match;
  }
  return english.find((v) => v.default) ?? english[0] ?? null;
}

// Chrome loads its voice list late; asking early makes it ready by the first lesson.
if (typeof window !== "undefined") window.speechSynthesis?.getVoices();

/** Read with the device voice, one sentence at a time. Long single utterances get cut
 *  off in Chrome, and sentence breaks give the voice a natural pause. */
function speakOnDevice(text: string, done: () => void): () => void {
  const synth = window.speechSynthesis;
  const words = text.split(/\s+/).length;
  if (!synth) {
    const timer = window.setTimeout(done, 1200 + words * 330);
    return () => window.clearTimeout(timer);
  }
  let stopped = false;
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const voice = deviceVoice();
  const next = (index: number) => {
    if (stopped) return;
    if (index >= sentences.length) { done(); return; }
    const utterance = new SpeechSynthesisUtterance(sentences[index]);
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    utterance.rate = 0.96;
    utterance.onend = () => next(index + 1);
    utterance.onerror = () => { if (!stopped) window.setTimeout(done, 400 + words * 200); };
    synth.speak(utterance);
  };
  synth.cancel();
  next(0);
  return () => { stopped = true; synth.cancel(); };
}

/** Speak one line; `done` fires when it has finished. Returns a function that stops it. */
export function narrate(text: string, done: () => void): () => void {
  let stopped = false;
  let stop: () => void = () => {};
  const onDevice = () => { if (!stopped) stop = speakOnDevice(text, done); };
  void preload(text).then((url) => {
    if (stopped) return;
    if (!url) { onDevice(); return; }
    const audio = new Audio(url);
    audio.onended = () => { if (!stopped) done(); };
    audio.onerror = onDevice;
    stop = () => audio.pause();
    audio.play().catch(onDevice);
  });
  return () => { stopped = true; stop(); };
}
