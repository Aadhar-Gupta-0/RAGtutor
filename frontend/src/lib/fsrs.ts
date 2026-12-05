// FSRS-4.5 spaced-repetition scheduler (Free Spaced Repetition Scheduler, open-spaced-repetition).
// Memory state per card: stability S (days until recall probability falls to 90%) and difficulty D (1-10).
// Default parameters are the published FSRS-4.5 defaults.

export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy

export type CardMemory = {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  last: number | null; // ms timestamp of the last review
  due: number; // ms timestamp
};

const W = [
  0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246,
  1.587, 0.2272, 2.8755,
];
const DECAY = -0.5;
const FACTOR = 19 / 81; // makes R(S, S) = 0.9
const RETENTION = 0.9;
const DAY = 86_400_000;
const MINUTE = 60_000;

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

export const newMemory = (now = Date.now()): CardMemory => ({ stability: 0, difficulty: 0, reps: 0, lapses: 0, last: null, due: now });

/** Probability of recall after `days` with stability `stability`. */
export const retrievability = (days: number, stability: number) =>
  stability > 0 ? Math.pow(1 + (FACTOR * days) / stability, DECAY) : 0;

const initDifficulty = (rating: Rating) => clamp(W[4] - (rating - 3) * W[5], 1, 10);

function nextDifficulty(d: number, rating: Rating) {
  const next = d - W[6] * (rating - 3);
  return clamp(W[7] * initDifficulty(3) + (1 - W[7]) * next, 1, 10); // mean reversion
}

function recallStability(d: number, s: number, r: number, rating: Rating) {
  const hard = rating === 2 ? W[15] : 1;
  const easy = rating === 4 ? W[16] : 1;
  return s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
}

const forgetStability = (d: number, s: number, r: number) =>
  W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r));

/** Days until recall probability falls to the target retention. */
const intervalDays = (s: number) => clamp(Math.round((s / FACTOR) * (Math.pow(RETENTION, 1 / DECAY) - 1)), 1, 36500);

export function review(memory: CardMemory, rating: Rating, now = Date.now()): CardMemory {
  let { stability, difficulty } = memory;
  if (memory.reps === 0 || memory.last === null) {
    stability = W[rating - 1];
    difficulty = initDifficulty(rating);
  } else {
    const elapsed = Math.max(0, (now - memory.last) / DAY);
    const r = retrievability(elapsed, stability);
    stability = rating === 1 ? Math.min(forgetStability(difficulty, stability, r), stability) : recallStability(difficulty, stability, r, rating);
    difficulty = nextDifficulty(difficulty, rating);
  }
  // A forgotten card comes back in the same session; otherwise wait for the FSRS interval.
  const due = rating === 1 ? now + 10 * MINUTE : now + intervalDays(stability) * DAY;
  return {
    stability,
    difficulty,
    reps: memory.reps + 1,
    lapses: memory.lapses + (rating === 1 && memory.reps > 0 ? 1 : 0),
    last: now,
    due,
  };
}

/** Human-readable next interval for each rating, shown on the buttons. */
export function preview(memory: CardMemory, now = Date.now()): Record<Rating, string> {
  const out = {} as Record<Rating, string>;
  for (const rating of [1, 2, 3, 4] as Rating[]) {
    const ms = review(memory, rating, now).due - now;
    out[rating] = ms < DAY ? `${Math.round(ms / MINUTE)}m` : ms < 30 * DAY ? `${Math.round(ms / DAY)}d` : `${Math.round(ms / (30 * DAY))}mo`;
  }
  return out;
}

/** Current recall probability of a reviewed card (null if never reviewed). */
export const recallNow = (memory: CardMemory, now = Date.now()) =>
  memory.last === null ? null : retrievability((now - memory.last) / DAY, memory.stability);
