"use client";

import { Fragment, type ReactNode } from "react";
import { describeSection } from "@/lib/athenix";

const CITATION = /\[([^\]\[,]+?\.[a-z0-9]+),\s*page\s+([^,\]]+),\s*chunk\s+(\d+)\]/gi;

/** "[Precalculus2e_8.2_….md, page 1, chunk 5]" -> "[§8.2 · 5]" */
export function shortenCitations(text: string) {
  return text.replace(CITATION, (_m, source: string, _page: string, chunk: string) => {
    const s = describeSection(source.trim());
    return `⟦${s.code ? `§${s.code}` : s.title} · ${chunk}⟧`;
  });
}

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|⟦[^⟧]+⟧)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("⟦")) return <span key={i} className="ax-inline-cite">{part.slice(1, -1)}</span>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Small Markdown subset: headings (shown modestly), paragraphs, bullet and numbered lists, bold, code. */
export function Prose({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = shortenCitations(text).split(/\r?\n/);
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];
  const flushPara = () => {
    if (para.length) blocks.push(<p key={blocks.length}>{inline(para.join(" "))}</p>);
    para = [];
  };
  const flushList = () => {
    if (!list) return;
    const items = list.items.map((item, i) => <li key={i}>{inline(item)}</li>);
    blocks.push(list.ordered ? <ol key={blocks.length}>{items}</ol> : <ul key={blocks.length}>{items}</ul>);
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trim();
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    const bullet = line.match(/^[-*•]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (!line) { flushPara(); flushList(); continue; }
    if (heading) { flushPara(); flushList(); blocks.push(<h4 key={blocks.length}>{inline(heading[1])}</h4>); continue; }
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
