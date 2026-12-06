"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, Layers, Mic, Moon, PenLine, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";

const NAV = [
  { href: "/proof", label: "Proof", icon: BookOpenCheck, tone: "proof" },
  { href: "/board", label: "Board", icon: PenLine, tone: "board" },
  { href: "/studio", label: "Studio", icon: Layers, tone: "studio" },
  { href: "/live", label: "Live", icon: Mic, tone: "live" },
] as const;

/** Floating navigation. Rendered once in the root layout. */
export function Dock() {
  const path = usePathname();
  const nav = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const active = NAV.find((item) => path.startsWith(item.href));

  // Clip the marker layer down to the active link. Re-measured when the dock resizes
  // (fonts loading, phone rotation).
  useEffect(() => {
    const host = nav.current;
    const layer = marker.current;
    if (!host || !layer) return;
    const place = () => {
      const link = host.querySelector<HTMLElement>('[aria-current="page"]');
      layer.classList.toggle("is-on", Boolean(link));
      if (!link) return;
      const left = link.offsetLeft;
      const right = host.offsetWidth - left - link.offsetWidth;
      layer.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(host);
    return () => observer.disconnect();
  }, [path]);

  return (
    <nav className="ax-dock" aria-label="Athenix">
      <Link href="/" className="ax-brand" aria-label="Athenix home" aria-current={path === "/" ? "page" : undefined}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 12 18.4 5.6M12 12h6.4" />
          <circle cx="18.4" cy="5.6" r="1.6" fill="currentColor" stroke="none" />
        </svg>
        <span>Athenix</span>
      </Link>
      <div className={`ax-dock-nav${active ? ` ax-tone-${active.tone}` : ""}`} ref={nav}>
        <span className="ax-dock-ind" ref={marker} aria-hidden />
        {NAV.map(({ href, label, icon: Icon, tone }) => {
          const current = path.startsWith(href);
          return (
            <Link key={href} href={href} className={`ax-nav ax-tone-${tone}${current ? " is-active" : ""}`} aria-current={current ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.9} aria-hidden />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
      <ThemeToggle />
    </nav>
  );
}

export function Shell({ children, wide = false, home = false }: { children: React.ReactNode; wide?: boolean; home?: boolean }) {
  return (
    <div className="ax-shell">
      <main className={`ax-main${wide ? " is-wide" : ""}${home ? " is-home" : ""}`}>{children}</main>
    </div>
  );
}

function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="ax-theme" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      {theme === "dark" ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
    </button>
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
