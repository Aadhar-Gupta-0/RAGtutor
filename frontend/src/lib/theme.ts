"use client";

// Light / dark theme. Light is the default; dark applies only once the student picks it,
// and that choice is stored in localStorage. An inline script in the root layout applies it
// before first paint (THEME_SCRIPT), so pages never flash the wrong theme.

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "athenix.theme";

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${KEY}")==="dark"?"dark":"light";var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})();`;

function read(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

export function setTheme(theme: Theme) {
  try { window.localStorage.setItem(KEY, theme); } catch { /* private mode: still apply for this visit */ }
  apply(theme);
}

/** The current theme; re-renders when it changes. Light during server rendering. */
export const useTheme = () => useSyncExternalStore(subscribe, read, () => "light" as Theme);
