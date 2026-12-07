import type { Metadata, Viewport } from "next";
import { Caveat, Gabarito, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "tldraw/tldraw.css";
import "./globals.css";
import { THEME_SCRIPT } from "@/lib/theme";

const display = Gabarito({ subsets: ["latin"], variable: "--ax-display", display: "swap" });
// Maths and science are full of π and θ, so the text and mono faces both carry Greek.
const sans = IBM_Plex_Sans({ subsets: ["latin", "greek"], variable: "--ax-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "greek"], variable: "--ax-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--ax-hand", display: "swap" });

export const metadata: Metadata = {
  title: "Athenix — learn your course, four ways",
  description:
    "A course-grounded AI tutor that answers only from your course material, with four ways to learn: ask and see the source, watch a chalkboard lesson, practise with flashcards and quizzes, or talk it through by voice.",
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
        {children}
      </body>
    </html>
  );
}
