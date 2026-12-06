import { createShapeId, type Editor, getIndices, toRichText, type TLShapeId } from "tldraw";

// Live ink: the tutor draws on the whiteboard stroke by stroke, in front of the learner.
// Every stroke becomes a normal, editable whiteboard shape. Lines, circles, boxes and
// curves are revealed along their length as if a pen were moving; text is written out
// letter by letter. Strokes from successive calls queue up, so the drawing keeps pace
// with the tutor's speech instead of appearing all at once.

export const INK_COLORS = [
  "black", "grey", "blue", "light-blue", "red", "light-red", "green", "light-green", "orange", "yellow", "violet", "light-violet",
] as const;
export type InkColor = (typeof INK_COLORS)[number];

// The tutor names colours freely ("gray", "white", "purple"). Anything it says is mapped to
// a colour the board has, so an unexpected name never stops a drawing.
const COLOR_WORDS: Record<string, InkColor> = {
  gray: "grey", silver: "grey", white: "grey", brown: "orange", gold: "yellow", amber: "yellow",
  pink: "light-red", magenta: "light-red", purple: "violet", lilac: "light-violet", lavender: "light-violet",
  cyan: "light-blue", teal: "light-blue", turquoise: "light-blue", navy: "blue", lime: "light-green", "dark-green": "green",
};

export function inkColor(name: unknown): InkColor {
  const key = String(name ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  if ((INK_COLORS as readonly string[]).includes(key)) return key as InkColor;
  return COLOR_WORDS[key] ?? COLOR_WORDS[key.replace(/^(light|dark|pale|bright)-/, "")] ?? "black";
}

/** Tidy one stroke as the tutor sent it: empty fields dropped, colour and size made valid,
 *  and broken points removed. Nothing is shortened: the tutor may draw as much as it likes. */
export function cleanStroke(raw: Record<string, unknown>): InkStroke {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) if (value !== null && value !== undefined) out[key] = value;
  for (const key of ["x1", "y1", "x2", "y2", "cx", "cy", "r", "x", "y", "w", "h"]) {
    if (typeof out[key] === "string" && out[key] !== "" && Number.isFinite(Number(out[key]))) out[key] = Number(out[key]);
  }
  out.color = inkColor(out.color);
  if (out.size !== "s" && out.size !== "m" && out.size !== "l") delete out.size;
  if (Array.isArray(out.points)) out.points = out.points.filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
  out.dashed = out.dashed === true;
  return out as unknown as InkStroke;
}

export type InkStroke = {
  kind: "line" | "arrow" | "circle" | "rect" | "curve" | "dot" | "text";
  x1?: number; y1?: number; x2?: number; y2?: number; // line, arrow
  cx?: number; cy?: number; r?: number; // circle
  x?: number; y?: number; w?: number; h?: number; // rect (top-left), dot and text (position)
  points?: Array<{ x: number; y: number }>; // curve
  text?: string;
  size?: "s" | "m" | "l";
  color?: InkColor;
  dashed?: boolean;
};

type Point = { x: number; y: number };

const queues = new WeakMap<Editor, Promise<void>>();
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const instant = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const has = (...values: Array<number | undefined>) => values.every((v) => typeof v === "number" && Number.isFinite(v));

/** Run `frame` with t from 0 to 1 over `duration` ms. */
function animate(editor: Editor, duration: number, frame: (t: number) => void) {
  return new Promise<void>((resolve) => {
    if (instant()) { frame(1); resolve(); return; }
    const start = performance.now();
    const step = (now: number) => {
      if (editor.isDisposed) { resolve(); return; }
      // The first frame's timestamp can be slightly earlier than `start`, so clamp both ends.
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      frame(t);
      if (t < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
}

/** Add points along each segment so a path can be revealed smoothly. */
function densify(points: Point[], spacing = 14): Point[] {
  const out: Point[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const steps = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / spacing));
    for (let s = 1; s <= steps; s++) out.push({ x: a.x + ((b.x - a.x) * s) / steps, y: a.y + ((b.y - a.y) * s) / steps });
  }
  return out;
}

/** A smooth path through a few given points (Catmull-Rom), so a curve described by
 *  eight points is drawn as a curve rather than as eight straight pieces. */
function smooth(points: Point[], perSegment = 8): Point[] {
  if (points.length < 3) return densify(points, 10);
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))];
  const out: Point[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 1; s <= perSegment; s++) {
      const t = s / perSegment;
      const blend = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      out.push({ x: blend(p0.x, p1.x, p2.x, p3.x), y: blend(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  return out;
}

const pathLength = (points: Point[]) =>
  points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);

/** Pen speed: longer strokes take longer, within sensible limits. */
const penTime = (length: number) => Math.min(1100, Math.max(320, length * 1.25));

/** Reveal a path as one line shape whose points grow from the first to the last. */
async function revealPath(
  editor: Editor, id: TLShapeId, path: Point[], style: { color: InkColor; dashed?: boolean; smooth: boolean },
) {
  const origin = path[0];
  const indices = getIndices(path.length);
  const upTo = (count: number) =>
    Object.fromEntries(
      path.slice(0, count).map((p, i) => [indices[i], { id: indices[i], index: indices[i], x: p.x - origin.x, y: p.y - origin.y }]),
    );
  editor.createShape({
    id, type: "line", x: origin.x, y: origin.y,
    props: { color: style.color, dash: style.dashed ? "dashed" : "draw", size: "m", spline: style.smooth ? "cubic" : "line", points: upTo(2) },
  });
  let shown = 2;
  await animate(editor, penTime(pathLength(path)), (t) => {
    const count = Math.max(2, Math.round(2 + easeOut(t) * (path.length - 2)));
    if (count === shown) return;
    shown = count;
    editor.updateShape({ id, type: "line", props: { points: upTo(count) } });
  });
}

async function drawStroke(editor: Editor, id: TLShapeId, stroke: InkStroke) {
  const color = stroke.color ?? "black";

  if (stroke.kind === "arrow" || stroke.kind === "line") {
    const dx = stroke.x2! - stroke.x1!;
    const dy = stroke.y2! - stroke.y1!;
    if (stroke.kind === "line") {
      await revealPath(editor, id, densify([{ x: stroke.x1!, y: stroke.y1! }, { x: stroke.x2!, y: stroke.y2! }]), { color, dashed: stroke.dashed, smooth: false });
      return;
    }
    // An arrow grows from its tail; the head appears when it arrives.
    editor.createShape({
      id, type: "arrow", x: stroke.x1!, y: stroke.y1!,
      props: { start: { x: 0, y: 0 }, end: { x: dx * 0.02, y: dy * 0.02 }, bend: 0, color, size: "m", dash: stroke.dashed ? "dashed" : "draw", arrowheadStart: "none", arrowheadEnd: "none" },
    });
    await animate(editor, penTime(Math.hypot(dx, dy)), (t) => {
      const k = Math.max(0.02, easeOut(t));
      editor.updateShape({ id, type: "arrow", props: { end: { x: dx * k, y: dy * k } } });
    });
    editor.updateShape({ id, type: "arrow", props: { arrowheadEnd: "arrow" } });
    return;
  }

  if (stroke.kind === "circle") {
    const ring: Point[] = Array.from({ length: 49 }, (_, i) => {
      const angle = -Math.PI / 2 + (i / 48) * Math.PI * 2;
      return { x: stroke.cx! + Math.cos(angle) * stroke.r!, y: stroke.cy! + Math.sin(angle) * stroke.r! };
    });
    await revealPath(editor, id, ring, { color, dashed: stroke.dashed, smooth: true });
    return;
  }

  if (stroke.kind === "rect") {
    const { x, y, w, h } = stroke as Required<Pick<InkStroke, "x" | "y" | "w" | "h">>;
    await revealPath(editor, id, densify([{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }, { x, y }]), { color, dashed: stroke.dashed, smooth: false });
    return;
  }

  if (stroke.kind === "curve") {
    await revealPath(editor, id, smooth(stroke.points!), { color, dashed: stroke.dashed, smooth: true });
    return;
  }

  if (stroke.kind === "dot") {
    editor.createShape({
      id, type: "geo", x: stroke.x! - 7, y: stroke.y! - 7, opacity: 0,
      props: { geo: "ellipse", w: 14, h: 14, fill: "solid", color, size: "s", dash: "solid" },
    });
    await animate(editor, 160, (t) => editor.updateShape({ id, type: "geo", opacity: easeOut(t) }));
    return;
  }

  // text: written out a letter at a time
  const text = stroke.text ?? "";
  editor.createShape({
    id, type: "text", x: stroke.x!, y: stroke.y!,
    props: { richText: toRichText(instant() ? text : ""), font: "draw", size: stroke.size ?? "m", color, autoSize: true, textAlign: "start" },
  });
  if (instant()) return;
  // A short label is written at a natural pace; a long one speeds up so it takes about 2.5 s at most.
  const letterPause = Math.max(4, Math.min(26, 2500 / Math.max(1, text.length)));
  for (let i = 1; i <= text.length; i++) {
    if (editor.isDisposed) return;
    editor.updateShape({ id, type: "text", props: { richText: toRichText(text.slice(0, i)) } });
    await wait(letterPause);
  }
}

/** A big drawing can grow past the edge of the screen. When a new stroke lands outside the
 *  view, the board zooms out just enough to show everything, so nothing is drawn unseen. */
function keepInView(editor: Editor, id: TLShapeId) {
  const bounds = editor.getShapePageBounds(id);
  if (!bounds || editor.getViewportPageBounds().contains(bounds)) return;
  editor.zoomToFit({ animation: { duration: instant() ? 0 : 500 } });
}

/** Why a stroke cannot be drawn, or null if it is complete. */
export function strokeProblem(stroke: InkStroke): string | null {
  switch (stroke.kind) {
    case "line":
    case "arrow": return has(stroke.x1, stroke.y1, stroke.x2, stroke.y2) ? null : `${stroke.kind} needs x1, y1, x2, y2`;
    case "circle": return has(stroke.cx, stroke.cy, stroke.r) && stroke.r! > 0 ? null : "circle needs cx, cy and a positive r";
    case "rect": return has(stroke.x, stroke.y, stroke.w, stroke.h) ? null : "rect needs x, y, w, h";
    case "curve": return stroke.points && stroke.points.length >= 2 ? null : "curve needs at least two points";
    case "dot": return has(stroke.x, stroke.y) ? null : "dot needs x, y";
    case "text": return has(stroke.x, stroke.y) && stroke.text ? null : "text needs x, y and text";
    default: return "unknown kind";
  }
}

/**
 * Queue strokes to be drawn in order. Returns straight away with the id each stroke
 * will have, so the tutor can keep talking (and point at them later) while the ink runs.
 */
export function sketch(editor: Editor, strokes: InkStroke[]): TLShapeId[] {
  const ids = strokes.map(() => createShapeId());
  const previous = queues.get(editor) ?? Promise.resolve();
  const next = previous.then(async () => {
    if (editor.isDisposed) return;
    editor.markHistoryStoppingPoint("tutor sketch");
    for (let i = 0; i < strokes.length; i++) {
      if (editor.isDisposed) return;
      try {
        await drawStroke(editor, ids[i], strokes[i]);
        keepInView(editor, ids[i]);
      } catch {
        // One bad stroke should not stop the rest of the drawing.
      }
      await wait(instant() ? 0 : 110);
    }
  });
  queues.set(editor, next);
  return ids;
}
