import { DEFAULT_THEME_ID } from "@period/core/constants/theme";
import { useEffect } from "react";

import { usePrefsStore } from "../stores/prefs-store.ts";
import { useThemeStore } from "../stores/theme-store.ts";
import { useThemeDecision } from "./use-theme-decision.ts";

/**
 * Puts the look on the page: dark mode, the palette and the language, as `theme-boot.js` does first. The palette is
 * the day's decision, so it follows her mood when she has asked for that.
 */
export function useApplyPrefs(): void {
  const mode = usePrefsStore((s) => s.mode);
  const view = useThemeDecision();
  const theme = view.decision.themeId;
  useEffect(() => useThemeStore.getState().set(view), [view]);
  const lang = usePrefsStore((s) => s.lang);
  useEffect(() => {
    const root = document.documentElement;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = mode === "dark" || (mode === "system" && query.matches);
      root.classList.toggle("dark-mode", dark);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [mode]);
  useEffect(() => {
    const root = document.documentElement;
    // The default palette is the base styles, so it needs no attribute.
    if (theme && theme !== DEFAULT_THEME_ID) root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
  }, [theme]);
  useEffect(() => {
    if (lang) document.documentElement.lang = lang;
  }, [lang]);
}
