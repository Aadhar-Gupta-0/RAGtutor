"use client";

// The app frame, laid out like ChatGPT or Claude: a left sidebar with the Athenix switcher
// (Proof, Board, Studio, Live) on top, the page's own history below it (chats, lessons),
// and the theme toggle at the bottom. The page itself fills the rest.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, Check, ChevronDown, Home, Layers, Menu, Mic, Moon, PanelLeft, PenLine, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";

export const FEATURES = [
  { href: "/proof", label: "Proof", icon: BookOpenCheck, tone: "proof", line: "Ask your course, with sources" },
  { href: "/board", label: "Board", icon: PenLine, tone: "board", line: "Watch it taught on a chalkboard" },
  { href: "/studio", label: "Studio", icon: Layers, tone: "studio", line: "Practise with cards and quizzes" },
  { href: "/live", label: "Live", icon: Mic, tone: "live", line: "Talk it through by voice" },
] as const;

// Sidebar open or closed, remembered in this browser.
const KEY = "athenix.sidebar";
const listeners = new Set<() => void>();
const readClosed = () => {
  try { return window.localStorage.getItem(KEY) === "closed"; } catch { return false; }
};
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
function setClosed(closed: boolean) {
  try { window.localStorage.setItem(KEY, closed ? "closed" : "open"); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}

export function Shell({
  children, wide = false, home = false, side, startClosed = false,
}: {
  children: React.ReactNode; wide?: boolean; home?: boolean; side?: React.ReactNode;
  /** Pages that do not need the sidebar (Live, an empty Studio) open with it closed. Opening it
   *  there lasts for the visit and does not change the remembered setting of other pages. */
  startClosed?: boolean;
}) {
  const stored = useSyncExternalStore(subscribe, readClosed, () => false);
  const [opened, setOpened] = useState(false);
  const closed = startClosed ? !opened : stored;
  const path = usePathname();
  const close = () => { if (startClosed) setOpened(false); else setClosed(true); };
  const open = () => { if (startClosed) setOpened(true); else setClosed(false); };
  // On phones the sidebar is a drawer, closed by default and after every navigation.
  const [drawer, setDrawer] = useState<string | null>(null);
  const drawerOpen = drawer === path;

  return (
    <div className={`ax-shell ax-app${closed ? " is-closed" : ""}${drawerOpen ? " is-drawer" : ""}`}>
      <aside className="ax-side" aria-label="Athenix">
        <div className="ax-side-top">
          <Switcher />
          <button type="button" className="ax-side-btn ax-side-hide" onClick={() => { close(); setDrawer(null); }} aria-label="Close sidebar" title="Close sidebar">
            <PanelLeft size={18} />
          </button>
        </div>
        <div className="ax-side-body" onClick={(e) => { if ((e.target as HTMLElement).closest("a, button")) setDrawer(null); }}>
          {side}
        </div>
        <div className="ax-side-foot">
          <ThemeToggle />
        </div>
      </aside>
      {drawerOpen ? <button type="button" className="ax-side-scrim" aria-label="Close menu" onClick={() => setDrawer(null)} /> : null}

      <main className={`ax-main${wide ? " is-wide" : ""}${home ? " is-home" : ""}`}>
        <div className="ax-main-tools">
          <button type="button" className="ax-side-btn ax-open-desktop" onClick={open} aria-label="Open sidebar" title="Open sidebar">
            <PanelLeft size={18} />
          </button>
          <button type="button" className="ax-side-btn ax-open-phone" onClick={() => setDrawer(path)} aria-label="Open menu">
            <Menu size={19} />
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}

/** "Athenix · Board ▾": switches between the four features, like ChatGPT's switcher. */
function Switcher() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = FEATURES.find((f) => path.startsWith(f.href));

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  return (
    <div className="ax-switch" ref={box}>
      <button type="button" className="ax-switch-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        <Mark />
        <span className="ax-switch-name">Athenix</span>
        {current ? <span className={`ax-switch-current ax-tone-${current.tone}`}>{current.label}</span> : null}
        <ChevronDown size={16} className="ax-switch-chev" />
      </button>
      {open ? (
        <div className="ax-switch-menu" role="menu">
          <Link href="/" role="menuitem" className="ax-switch-item" onClick={() => setOpen(false)}>
            <span className="ax-switch-icon"><Home size={17} /></span>
            <span><strong>Home</strong><small>What Athenix is</small></span>
            {path === "/" ? <Check size={16} className="ax-switch-check" /> : null}
          </Link>
          <div className="ax-switch-sep" />
          {FEATURES.map(({ href, label, icon: Icon, tone, line }) => (
            <Link key={href} href={href} role="menuitem" className={`ax-switch-item ax-tone-${tone}`} onClick={() => setOpen(false)}>
              <span className="ax-switch-icon"><Icon size={17} /></span>
              <span><strong>{label}</strong><small>{line}</small></span>
              {current?.href === href ? <Check size={16} className="ax-switch-check" /> : null}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The Athenix mark: four inks, one per mode, as four petals of one shape. */
export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg className="ax-mark-svg" width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="1" y="1" width="10.4" height="10.4" rx="5.2" ry="5.2" fill="var(--ink-proof)" style={{ borderRadius: 0 }} />
      <path d="M12.6 1H18a5 5 0 0 1 5 5v5.4H12.6Z" fill="var(--ink-board)" />
      <path d="M1 12.6h10.4V23H6a5 5 0 0 1-5-5Z" fill="var(--ink-studio)" />
      <rect x="12.6" y="12.6" width="10.4" height="10.4" rx="5.2" fill="var(--ink-live)" />
    </svg>
  );
}

export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="ax-side-item ax-theme-row" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`}>
      {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}

/** A "New …" row and a "Recents" list for the sidebar, shared by Proof and Board. */
export function SideHistory({
  newLabel, onNew, items, activeId, onPick, onDelete, empty,
}: {
  newLabel: string;
  onNew: () => void;
  items: Array<{ id: string; title: string }>;
  activeId: string | null;
  onPick: (id: string) => void;
  onDelete: (id: string) => void;
  empty?: string;
}) {
  return (
    <>
      <button type="button" className="ax-side-item ax-side-new" onClick={onNew}>
        <PenLineIcon /> <span>{newLabel}</span>
      </button>
      <p className="ax-side-label">Recents</p>
      {items.length ? (
        <ul className="ax-side-list">
          {items.map((item) => (
            <li key={item.id} className={item.id === activeId ? "is-active" : undefined}>
              <button type="button" onClick={() => onPick(item.id)} aria-current={item.id === activeId ? "true" : undefined}>{item.title}</button>
              <button type="button" className="ax-side-del" aria-label={`Delete “${item.title}”`} onClick={() => onDelete(item.id)}>×</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ax-side-empty">{empty ?? "Nothing yet."}</p>
      )}
    </>
  );
}

function PenLineIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.4 2.6a2 2 0 0 1 3 3L12 15l-4 1 1-4Z" />
    </svg>
  );
}

export function PageHead({ title, children, tone }: { title: string; children?: React.ReactNode; tone: string }) {
  return (
    <header className={`ax-head ax-tone-${tone}`}>
      <h1>{title}</h1>
      {children ? <p className="ax-lede">{children}</p> : null}
    </header>
  );
}

/** The other three modes, as a row of doors out of the current one. Whatever the student
 *  has typed goes with them (Board and Studio take it as the topic). */
export function OtherModes({ current, text = "" }: { current: (typeof FEATURES)[number]["tone"]; text?: string }) {
  const q = text.trim();
  const href = (tone: string, base: string) =>
    !q || tone === "live" ? base : tone === "proof" ? `${base}?q=${encodeURIComponent(q)}` : `${base}?topic=${encodeURIComponent(q)}`;
  return (
    <nav className="ax-modes" aria-label="Other ways to learn this">
      <p>Athenix has four ways to learn. You are in {FEATURES.find((f) => f.tone === current)?.label}.</p>
      <div>
        {FEATURES.filter((f) => f.tone !== current).map(({ href: base, label, icon: Icon, tone, line }) => (
          <Link key={tone} href={href(tone, base)} className={`ax-mode-door ax-tone-${tone}`}>
            <span className="ax-mode-door-icon"><Icon size={19} /></span>
            <span><strong>{label}</strong><small>{line}</small></span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
