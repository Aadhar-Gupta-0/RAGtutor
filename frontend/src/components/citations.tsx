"use client";

import { useState } from "react";
import { type Passage, passageLabel } from "@/lib/athenix";

/** Numbered citation chips; clicking one shows the passage text it points at. */
export function CiteChips({ cite, passages }: { cite: number[]; passages: Passage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const shown = cite.map((n) => passages.find((p) => p.n === n)).filter((p): p is Passage => Boolean(p));
  if (!shown.length) return null;
  const current = shown.find((p) => p.n === open);
  return (
    <span className="ax-cites">
      {shown.map((p) => (
        <button
          key={p.n}
          type="button"
          className={`ax-chip${open === p.n ? " is-open" : ""}`}
          onClick={() => setOpen(open === p.n ? null : p.n)}
          title={passageLabel(p)}
        >
          [{p.n}] {passageLabel(p)}
        </button>
      ))}
      {current ? (
        <span className="ax-passage" role="note">
          <strong>{passageLabel(current)}</strong>
          {current.text}
        </span>
      ) : null}
    </span>
  );
}

export function PassageList({ passages }: { passages: Passage[] }) {
  if (!passages.length) return null;
  return (
    <details className="ax-sources">
      <summary>Source passages ({passages.length})</summary>
      <ol>
        {passages.map((p) => (
          <li key={p.n} value={p.n}>
            <strong>{passageLabel(p)}</strong>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>
    </details>
  );
}
