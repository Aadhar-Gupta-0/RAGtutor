// A tiny, safe evaluator for board plots: y = f(x).
// Grammar: numbers, x, pi, e, + - * / ^, parentheses, implicit multiplication (2x, 2sin(x)),
// and the functions sin cos tan sqrt abs log exp. Nothing is ever passed to eval.

type Node = (x: number) => number;

const FUNCS: Record<string, (v: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, log: Math.log, exp: Math.exp,
};

function tokenize(source: string): string[] {
  const tokens = source.toLowerCase().replace(/θ/g, "x").match(/\d*\.?\d+|[a-z]+|[-+*/^()]/g) ?? [];
  // Split glued identifiers such as "pix" or "xsin" into known names.
  const out: string[] = [];
  for (const token of tokens) {
    if (!/^[a-z]+$/.test(token)) { out.push(token); continue; }
    let rest = token;
    while (rest) {
      const name = ["sqrt", "sin", "cos", "tan", "abs", "log", "exp", "pi", "x", "e"].find((n) => rest.startsWith(n));
      if (!name) throw new Error(`Unknown name in ${token}`);
      out.push(name);
      rest = rest.slice(name.length);
    }
  }
  return out;
}

export function compile(source: string): Node {
  const tokens = tokenize(source);
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  const startsFactor = (t: string | undefined) => t !== undefined && (t === "(" || /^[\d.]/.test(t) || /^[a-z]/.test(t));

  function expression(): Node {
    let left = term();
    while (peek() === "+" || peek() === "-") {
      const op = next(); const l = left; const r = term();
      left = op === "+" ? (x) => l(x) + r(x) : (x) => l(x) - r(x);
    }
    return left;
  }
  function term(): Node {
    let left = unary();
    for (;;) {
      if (peek() === "*" || peek() === "/") {
        const op = next(); const l = left; const r = unary();
        left = op === "*" ? (x) => l(x) * r(x) : (x) => l(x) / r(x);
      } else if (startsFactor(peek())) {
        const l = left; const r = power(); // implicit multiplication
        left = (x) => l(x) * r(x);
      } else return left;
    }
  }
  function unary(): Node {
    if (peek() === "-") { next(); const v = unary(); return (x) => -v(x); }
    if (peek() === "+") { next(); return unary(); }
    return power();
  }
  function power(): Node {
    const base = factor();
    if (peek() === "^") { next(); const exp = unary(); return (x) => Math.pow(base(x), exp(x)); }
    return base;
  }
  function factor(): Node {
    const t = next();
    if (t === undefined) throw new Error("Unexpected end");
    if (t === "(") { const v = expression(); if (next() !== ")") throw new Error("Missing )"); return v; }
    if (/^[\d.]/.test(t)) { const n = Number(t); return () => n; }
    if (t === "x") return (x) => x;
    if (t === "pi") return () => Math.PI;
    if (t === "e") return () => Math.E;
    const fn = FUNCS[t];
    if (fn) {
      if (peek() === "(") { next(); const v = expression(); if (next() !== ")") throw new Error("Missing )"); return (x) => fn(v(x)); }
      const v = power(); return (x) => fn(v(x));
    }
    throw new Error(`Unexpected ${t}`);
  }

  const result = expression();
  if (i < tokens.length) throw new Error(`Unexpected ${tokens[i]}`);
  return result;
}

/** SVG path for y = f(x) inside a box; breaks the line at asymptotes and out-of-range values. */
export function plotPath(
  source: string,
  box: { x: number; y: number; w: number; h: number; xmin: number; xmax: number; ymin: number; ymax: number },
  samples = 240,
): string {
  let fn: Node;
  try { fn = compile(source); } catch { return ""; }
  const sx = (v: number) => box.x + ((v - box.xmin) / (box.xmax - box.xmin)) * box.w;
  const sy = (v: number) => box.y + box.h - ((v - box.ymin) / (box.ymax - box.ymin)) * box.h;
  const span = box.ymax - box.ymin;
  let d = "";
  let pen = false;
  let prev: number | null = null;
  for (let k = 0; k <= samples; k++) {
    const xv = box.xmin + ((box.xmax - box.xmin) * k) / samples;
    const yv = fn(xv);
    const inside = Number.isFinite(yv) && yv >= box.ymin - span && yv <= box.ymax + span;
    const jump = prev !== null && Math.abs(yv - prev) > span; // e.g. tan near π/2
    if (!inside || jump) { pen = false; prev = inside ? yv : null; if (!inside) continue; }
    const py = Math.min(Math.max(sy(yv), box.y - 4), box.y + box.h + 4);
    d += `${pen ? "L" : "M"}${sx(xv).toFixed(1)} ${py.toFixed(1)} `;
    pen = true;
    prev = yv;
  }
  return d.trim();
}
