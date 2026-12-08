"use client";

import * as React from "react";

export type ThemePreference = "dark" | "day" | "system";
export type ResolvedTheme = "dark" | "day";

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  isMounted: boolean;
  setTheme: (next: ThemePreference) => void;
}

const STORAGE_KEY = "hackprep-theme";

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "dark",
  resolvedTheme: "dark",
  isMounted: false,
  setTheme: () => undefined,
});

function resolvePreference(pref: ThemePreference): ResolvedTheme {
  if (pref === "dark" || pref === "day") return pref;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches) {
    return "day";
  }
  return "dark";
}

function applyDocumentTheme(resolved: ResolvedTheme, isAnimated: boolean) {
  const root = document.documentElement;
  if (isAnimated) {
    root.classList.add("hp-theme-transition");
    window.setTimeout(() => root.classList.remove("hp-theme-transition"), 240);
  }
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved === "day" ? "light" : "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<ThemePreference>("dark");
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>("dark");
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const initialPref: ThemePreference =
      stored === "dark" || stored === "day" || stored === "system" ? stored : "dark";
    const resolved = resolvePreference(initialPref);
    setThemeState(initialPref);
    setResolvedTheme(resolved);
    applyDocumentTheme(resolved, false);
    setIsMounted(true);

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const handleMediaChange = () => {
      const current = window.localStorage.getItem(STORAGE_KEY) as ThemePreference | null;
      if (current === "system") {
        const nextResolved = media.matches ? "day" : "dark";
        setResolvedTheme(nextResolved);
        applyDocumentTheme(nextResolved, true);
      }
    };
    media.addEventListener("change", handleMediaChange);
    return () => media.removeEventListener("change", handleMediaChange);
  }, []);

  const setTheme = React.useCallback((next: ThemePreference) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    const resolved = resolvePreference(next);
    setThemeState(next);
    setResolvedTheme(resolved);
    applyDocumentTheme(resolved, true);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, isMounted, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return React.useContext(ThemeContext);
}
