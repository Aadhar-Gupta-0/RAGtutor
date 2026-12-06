import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "tldraw/tldraw.css";
import "./globals.css";
import { Dock } from "@/components/shell";
import { THEME_SCRIPT } from "@/lib/theme";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--ax-display", display: "swap" });
// A trigonometry course is full of π and θ, so the text and mono faces both carry Greek.
const sans = IBM_Plex_Sans({ subsets: ["latin", "greek"], variable: "--ax-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "greek"], variable: "--ax-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--ax-hand", display: "swap" });

export const metadata: Metadata = {
  title: "Athenix — Wisdom with receipts",
  description:
    "A course-grounded AI tutor: cited answers, a chalkboard professor, a study studio with spaced repetition, and a live voice tutor.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved or system theme before first paint, so there is no flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        {/* The dock lives here, outside the pages, so its active marker can slide between routes. */}
        <Dock />
        {children}
      </body>
    </html>
  );
}
