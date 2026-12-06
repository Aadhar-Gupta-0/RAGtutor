"use client";

import { Fragment, type ReactNode } from "react";
import { describeSection } from "@/lib/athenix";

const CITATION = /\[([^\]\[,]+?\.[a-z0-9]+),\s*page\s+([^,\]]+),\s*chunk\s+(\d+)\]/gi;

/** "[Precalculus2e_8.2_….md, page 1, chunk 5]" -> a "§8.2 · 5" marker that also carries "file#chunk". */
export function shortenCitations(text: string) {
  return text.replace(CITATION, (_m, source: string, _page: string, chunk: string) => {
    const s = describeSection(source.trim());
    return `⟦${s.code ? `§${s.code}` : s.title} · ${chunk}|${source.trim()}#${chunk}⟧`;
  });
}

const SYMBOLS: Record<string, string> = {
  pi: "π", theta: "θ", alpha: "α", beta: "β", gamma: "γ", phi: "φ", omega: "ω", lambda: "λ", Delta: "Δ", delta: "δ",
  cdot: "·", times: "×", div: "÷", pm: "±", mp: "∓", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", ne: "≠",
  approx: "≈", infty: "∞", circ: "°", degree: "°", to: "→", rightarrow: "→", Rightarrow: "⇒", quad: " ", qquad: "  ",
};
const SUPERSCRIPT: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", n: "ⁿ" };

/** Readable plain text for the LaTeX models often write: \frac{\pi}{2} -> π/2, x^{2} -> x². */
function delatex(math: string) {
  let s = math
    .replace(/\^\s*\{?\s*\\circ\s*\}?/g, "°")
    .replace(/\\([A-Za-z]+)/g, (m, name: string) => SYMBOLS[name] ?? m);
  for (let i = 0; i < 3; i++) {
    s = s
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a: string, b: string) =>
        `${a.length > 1 ? `(${a})` : a}/${b.length > 1 ? `(${b})` : b}`)
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, (_m, a: string) => (a.length > 1 ? `√(${a})` : `√${a}`));
  }
  return s
    .replace(/\\(left|right|big|Big)\s*/g, "")
    .replace(/\\text\s*\{([^{}]*)\}/g, "$1")
    .replace(/\\([A-Za-z]+)/g, (m, name: string) => SYMBOLS[name] ?? (/^(sin|cos|tan|cot|sec|csc|log|ln|arcsin|arccos|arctan|lim|max|min)$/.test(name) ? name : m))
    .replace(/\^\{([^{}]*)\}|\^(\w)/g, (m, a: string | undefined, b: string | undefined) => {
      const exp = a ?? b ?? "";
      return [...exp].every((c) => SUPERSCRIPT[c]) ? [...exp].map((c) => SUPERSCRIPT[c]).join("") : `^(${exp})`;
    })
    .replace(/[{}]/g, "")
    .replace(/\\,|\\;|\\!/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** \( … \), \[ … \] and $$ … $$ become $…$ (shown as maths) with the LaTeX made readable. */
export function normalizeMath(text: string) {
  return text
    .replace(/\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$/g, (_m, a: string | undefined, b: string | undefined) => `\n$${delatex(a ?? b ?? "")}$\n`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_m, a: string) => `$${delatex(a)}$`)
    .replace(/\$([^$\n]+)\$/g, (_m, a: string) => `$${delatex(a)}$`);
}

type OnCite = (key: string) => void;

function inline(text: string, onCite?: OnCite): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\$[^$\n]+\$|⟦[^⟧]+⟧)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) return <span key={i} className="ax-math">{part.slice(1, -1)}</span>;
    if (part.startsWith("⟦")) {
      const [label, key] = part.slice(1, -1).split("|");
      return onCite && key ? (
        <button key={i} type="button" className="ax-inline-cite" onClick={() => onCite(key)} title="Show this source">{label}</button>
      ) : (
        <span key={i} className="ax-inline-cite">{label}</span>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Small Markdown subset: headings (shown modestly), paragraphs, bullet and numbered lists, bold, code. */
export function Prose({ text, onCite }: { text: string; onCite?: OnCite }) {
  const blocks: ReactNode[] = [];
  const lines = shortenCitations(normalizeMath(text)).split(/\r?\n/);
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];
  const flushPara = () => {
    if (para.length) blocks.push(<p key={blocks.length}>{inline(para.join(" "), onCite)}</p>);
    para = [];
  };
  const flushList = () => {
    if (!list) return;
    const items = list.items.map((item, i) => <li key={i}>{inline(item, onCite)}</li>);
    blocks.push(list.ordered ? <ol key={blocks.length}>{items}</ol> : <ul key={blocks.length}>{items}</ul>);
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trim();
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    const bullet = line.match(/^[-*•]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (!line) { flushPara(); flushList(); continue; }
    if (heading) { flushPara(); flushList(); blocks.push(<h4 key={blocks.length}>{inline(heading[1], onCite)}</h4>); continue; }
    if (bullet || numbered) {
      flushPara();
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) { flushList(); list = { ordered, items: [] }; }
      list.items.push((bullet ?? numbered)![1]);
      continue;
    }
    flushList();
    para.push(line);
  }
  flushPara();
  flushList();
  return <div className="ax-prose">{blocks}</div>;
}
