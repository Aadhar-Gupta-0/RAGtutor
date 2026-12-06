"use client";

import { useEffect, useRef, useState } from "react";
import { FilePlus2, LoaderCircle } from "lucide-react";
import {
  type CourseDocument, describeSection, errorText, listDocuments, MAX_UPLOAD_MB, type Section, uploadDocument, UPLOAD_TYPES,
} from "@/lib/athenix";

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

const reloaders = new Set<() => void>();

/** Fetch the file list again, after the student added a file (and again a little later,
 *  in case indexing outlived the request). */
export function reloadSections() {
  memo = null;
  reloaders.forEach((reload) => reload());
}

/** The indexed course files, as sections sorted by their number; uploads come last. */
export function useSections() {
  const [sections, setSections] = useState<Section[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const reload = () => setVersion((v) => v + 1);
    reloaders.add(reload);
    return () => { reloaders.delete(reload); };
  }, []);
  useEffect(() => {
    let live = true;
    memo ??= loadDocuments().catch((e) => { memo = null; throw e; });
    memo
      .then((docs) => {
        if (!live) return;
        const list = docs.map((d) => describeSection(d.filename));
        list.sort((a, b) =>
          Number(!a.code) - Number(!b.code) ||
          a.code.localeCompare(b.code, undefined, { numeric: true }) || a.title.localeCompare(b.title));
        setSections(list);
        setError(null);
      })
      .catch((e) => live && setError(errorText(e)));
    return () => { live = false; };
  }, [version]);
  return { sections, error, loading: !sections.length && !error };
}

/** Section dropdown grouped by chapter, with a button to add a book or chapter (PDF, Word,
 *  text). An added file is indexed, joins the list under "Your uploads" and is selected.
 *  Value is the file name; "" means the whole course. */
export function SectionSelect({
  sections, value, onChange, anyLabel = "Whole course", addOnly = false,
}: {
  sections: Section[]; value: string; onChange: (file: string) => void; anyLabel?: string;
  /** Show only the "Add PDF" button, without the section dropdown (Studio). */
  addOnly?: boolean;
}) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const chapters = new Map<string, Section[]>();
  for (const s of sections) chapters.set(s.chapter, [...(chapters.get(s.chapter) ?? []), s]);
  // A section passed in the URL is shown even before the list arrives.
  const pending = value && !sections.some((s) => s.file === value) ? describeSection(value) : null;

  async function add(file: File) {
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setMessage({ text: `“${file.name}” is over ${MAX_UPLOAD_MB} MB. Split the book into chapters and add them one by one.`, bad: true });
      return;
    }
    setUploading(file.name);
    setMessage(null);
    try {
      const result = await uploadDocument(file);
      if (result?.status === "indexed" || result?.status === "skipped") {
        reloadSections();
        onChange(result.filename);
        setMessage({ text: `Added “${describeSection(result.filename).title}”. It is selected now.` });
      } else {
        setMessage({ text: result?.reason ? `Could not add it: ${result.reason}.` : "Could not add that file.", bad: true });
      }
    } catch (error) {
      // A long book can outlast the request while the server keeps indexing it.
      setMessage({ text: `${errorText(error)} If the file was large it may still be indexing; it will appear in the list shortly.`, bad: true });
      window.setTimeout(reloadSections, 30_000);
    } finally {
      setUploading(null);
    }
  }

  return (
    <>
      {addOnly ? null : <select className="ax-select" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Section">
        <option value="">{sections.length ? anyLabel : `${anyLabel} (loading sections…)`}</option>
        {pending ? <option value={value}>{pending.code ? `${pending.code} ${pending.title}` : pending.title}</option> : null}
        {[...chapters].map(([chapter, list]) => (
          <optgroup key={chapter} label={/^\d+$/.test(chapter) ? `Chapter ${chapter}` : chapter}>
            {list.map((s) => (
              <option key={s.file} value={s.file}>
                {s.code ? `${s.code} ${s.title}` : s.title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>}
      <button
        type="button"
        className="ax-btn ax-btn-ghost ax-add-file"
        onClick={() => input.current?.click()}
        disabled={Boolean(uploading)}
        title={`Add a book or chapter (PDF, Word or text, up to ${MAX_UPLOAD_MB} MB)`}
      >
        {uploading ? <LoaderCircle className="ax-spin" size={16} /> : <FilePlus2 size={16} />}
        {uploading ? "Reading…" : "Add PDF"}
      </button>
      <input
        ref={input}
        type="file"
        accept={UPLOAD_TYPES}
        hidden
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void add(file); }}
      />
      {uploading || message ? (
        <p className={`ax-add-note${message?.bad ? " is-bad" : ""}`} role="status">
          {uploading ? `Reading and indexing “${uploading}”. A whole book can take a few minutes…` : message?.text}
        </p>
      ) : null}
    </>
  );
}
