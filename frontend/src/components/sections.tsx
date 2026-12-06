"use client";

import { useEffect, useState } from "react";
import { type CourseDocument, describeSection, errorText, listDocuments, type Section } from "@/lib/athenix";

let memo: Promise<CourseDocument[]> | null = null;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The course file list. A sleeping backend (free hosting) can take a minute to wake, so
 *  failures and empty answers are retried for about two minutes and never cached. */
async function loadDocuments(): Promise<CourseDocument[]> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      const docs = await listDocuments();
      if (docs.length) return docs;
    } catch (error) {
      lastError = error;
    }
    await wait(Math.min(4000 + attempt * 2000, 12000));
  }
  throw lastError ?? new Error("The course has no indexed sections yet.");
}

/** The indexed course files, as sections sorted by their number. */
export function useSections() {
  const [sections, setSections] = useState<Section[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    memo ??= loadDocuments().catch((e) => { memo = null; throw e; });
    memo
      .then((docs) => {
        if (!live) return;
        const list = docs.map((d) => describeSection(d.filename));
        list.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }) || a.title.localeCompare(b.title));
        setSections(list);
      })
      .catch((e) => live && setError(errorText(e)));
    return () => { live = false; };
  }, []);
  return { sections, error, loading: !sections.length && !error };
}

/** Section dropdown grouped by chapter; value is the file name, "" means "any section". */
export function SectionSelect({
  sections, value, onChange, anyLabel = "Whole course",
}: { sections: Section[]; value: string; onChange: (file: string) => void; anyLabel?: string }) {
  const chapters = new Map<string, Section[]>();
  for (const s of sections) chapters.set(s.chapter, [...(chapters.get(s.chapter) ?? []), s]);
  // A section passed in the URL is shown even before the list arrives.
  const pending = value && !sections.some((s) => s.file === value) ? describeSection(value) : null;
  return (
    <select className="ax-select" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Section">
      <option value="">{sections.length ? anyLabel : `${anyLabel} (loading sections…)`}</option>
      {pending ? <option value={value}>{pending.code} {pending.title}</option> : null}
      {[...chapters].map(([chapter, list]) => (
        <optgroup key={chapter} label={/^\d+$/.test(chapter) ? `Chapter ${chapter}` : chapter}>
          {list.map((s) => (
            <option key={s.file} value={s.file}>
              {s.code} {s.title}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
