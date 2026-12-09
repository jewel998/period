import { CUSTOM_THEME_ID, DEFAULT_THEME_ID } from "@period/core/constants/theme";
import { useEffect } from "react";

import { usePrefsStore } from "../stores/prefs-store.ts";
import { useThemeStore } from "../stores/theme-store.ts";
import { useThemeDecision } from "./use-theme-decision.ts";

const VALID_SEED = /^#[0-9a-f]{6}$/i;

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
  const customSeed = usePrefsStore((s) => s.customSeed);
  const custom = theme === CUSTOM_THEME_ID ? customSeed : null;
  useEffect(() => {
    if (!custom || !VALID_SEED.test(custom)) return undefined;
    const root = document.documentElement;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    let applied: string[] = [];
    let cancelled = false;
    // The colour maths is only loaded for someone who made a palette of her own.
    const ready = Promise.all([
      import("@period/tokens/utils/resolve"),
      import("@period/tokens/utils/to-css"),
    ]).then(([{ resolveTheme }, { themeToVars }]) => {
      const resolved = resolveTheme({ id: CUSTOM_THEME_ID, name: "Custom", seed: custom });
      return (dark: boolean) => {
        const vars = {
          ...themeToVars(resolved, "light"),
          ...(dark ? themeToVars(resolved, "dark") : {}),
        };
        for (const name of applied) root.style.removeProperty(name);
        applied = Object.keys(vars);
        for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
      };
    });
    const paint = () => {
      void ready.then((apply) => {
        if (!cancelled) apply(root.classList.contains("dark-mode"));
      });
    };
    paint();
    // The class is set by the mode effect above, so look again when it or the device's setting changes.
    const watcher = new MutationObserver(paint);
    watcher.observe(root, { attributes: true, attributeFilter: ["class"] });
    query.addEventListener("change", paint);
    return () => {
      cancelled = true;
      watcher.disconnect();
      query.removeEventListener("change", paint);
      for (const name of applied) root.style.removeProperty(name);
    };
  }, [custom]);
  useEffect(() => {
    if (lang) document.documentElement.lang = lang;
  }, [lang]);
}
