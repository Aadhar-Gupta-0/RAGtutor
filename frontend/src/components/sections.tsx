"use client";

import { useEffect, useState } from "react";
import { type CourseDocument, describeSection, errorText, listDocuments, type Section } from "@/lib/athenix";

let memo: Promise<CourseDocument[]> | null = null;

/** The indexed course files, as sections sorted by their number. */
export function useSections() {
  const [sections, setSections] = useState<Section[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    memo ??= listDocuments().catch((e) => { memo = null; throw e; });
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
  return { sections, error };
}

/** Section dropdown grouped by chapter; value is the file name, "" means "any section". */
export function SectionSelect({
  sections, value, onChange, anyLabel = "Whole course",
}: { sections: Section[]; value: string; onChange: (file: string) => void; anyLabel?: string }) {
  const chapters = new Map<string, Section[]>();
  for (const s of sections) chapters.set(s.chapter, [...(chapters.get(s.chapter) ?? []), s]);
  return (
    <select className="ax-select" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Section">
      <option value="">{anyLabel}</option>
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
