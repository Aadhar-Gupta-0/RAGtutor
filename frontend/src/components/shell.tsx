"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, Home, Layers, Mic, PenLine } from "lucide-react";

const NAV = [
  { href: "/", label: "Home", icon: Home, tone: "home" },
  { href: "/proof", label: "Proof", icon: BookOpenCheck, tone: "proof" },
  { href: "/board", label: "Board", icon: PenLine, tone: "board" },
  { href: "/studio", label: "Studio", icon: Layers, tone: "studio" },
  { href: "/live", label: "Live", icon: Mic, tone: "live" },
] as const;

export function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  const path = usePathname();
  return (
    <div className="ax-shell">
      <nav className="ax-rail" aria-label="Athenix">
        <Link href="/" className="ax-mark" aria-label="Athenix home">
          <span>A</span>
        </Link>
        {NAV.map(({ href, label, icon: Icon, tone }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link key={href} href={href} className={`ax-nav ax-tone-${tone}${active ? " is-active" : ""}`} aria-current={active ? "page" : undefined}>
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <main className={`ax-main${wide ? " is-wide" : ""}`}>{children}</main>
    </div>
  );
}

export function PageHead({ eyebrow, title, children, tone }: { eyebrow: string; title: string; children?: React.ReactNode; tone: string }) {
  return (
    <header className={`ax-head ax-tone-${tone}`}>
      <p className="ax-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children ? <p className="ax-lede">{children}</p> : null}
    </header>
  );
}
