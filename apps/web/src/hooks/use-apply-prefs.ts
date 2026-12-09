import { useEffect } from "react";

import { usePrefsStore } from "../stores/prefs-store.ts";

/** Puts the saved look on the page: dark mode, the palette and the language, as `theme-boot.js` does first. */
export function useApplyPrefs(): void {
  const mode = usePrefsStore((s) => s.mode);
  const theme = usePrefsStore((s) => s.theme);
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
    if (theme) root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
  }, [theme]);
  useEffect(() => {
    if (lang) document.documentElement.lang = lang;
  }, [lang]);
}
