import type { Metadata } from "next";
import { Caveat, Fraunces, Inter } from "next/font/google";
import "tldraw/tldraw.css";
import "./globals.css";
import { THEME_SCRIPT } from "@/lib/theme";

const serif = Fraunces({ subsets: ["latin"], variable: "--ax-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--ax-sans", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--ax-hand", display: "swap" });

export const metadata: Metadata = {
  title: "Athenix — Wisdom with receipts",
  description:
    "A course-grounded AI tutor: cited answers, a chalkboard professor, a study studio with spaced repetition, and a live voice tutor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the saved or system theme before first paint, so there is no flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
