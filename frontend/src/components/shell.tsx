"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, Home, Layers, Mic, Moon, PenLine, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";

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
        <ThemeToggle />
      </nav>
      <main className={`ax-main${wide ? " is-wide" : ""}`}>{children}</main>
    </div>
  );
}

function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="ax-theme"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      {theme === "dark" ? <Sun size={17} strokeWidth={1.8} /> : <Moon size={17} strokeWidth={1.8} />}
    </button>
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
