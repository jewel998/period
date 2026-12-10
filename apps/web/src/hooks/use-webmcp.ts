import { LOCALES } from "@period/i18n/constants/locales";
import { activate } from "@period/i18n/services/activate";
import { releasedLocaleIds } from "@period/i18n/utils/locales";
import { negotiateLocale } from "@period/i18n/utils/negotiate";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { themes } from "virtual:period-themes";

import { usePrefsStore } from "../stores/prefs-store.ts";
import { createWebMcpTools, type WebMcpScreen } from "../utils/webmcp-tools.ts";

const PATHS: Record<WebMcpScreen, "/" | "/calendar" | "/insights" | "/people" | "/settings"> = {
  today: "/",
  calendar: "/calendar",
  insights: "/insights",
  people: "/people",
  settings: "/settings",
};

/**
 * Offers the app's settings to an AI assistant in the browser, through WebMCP, while she is in the app. A browser without
 * WebMCP has no `document.modelContext`, and then nothing happens. The tools are taken away again when the app frame goes.
 */
export function useWebMcp(): void {
  const navigate = useNavigate();
  useEffect(() => {
    const context = document.modelContext;
    if (!context) return undefined;
    const controller = new AbortController();
    const tools = createWebMcpTools({
      prefs: {
        get: () => usePrefsStore.getState(),
        set: (patch) => usePrefsStore.getState().set(patch),
      },
      themes,
      languages: LOCALES.filter((l) => l.status === "released").map((l) => l.id),
      setLanguage: (lang) => {
        // The words change at once, and so do the page's language, direction and fonts.
        void activate(lang ?? negotiateLocale(navigator.languages, releasedLocaleIds()));
      },
      open: (screen) => void navigate({ to: PATHS[screen] }),
    });
    const registered = Promise.all(
      tools.map((tool) => context.registerTool(tool, { signal: controller.signal })),
    ).catch(() => undefined);
    // Older versions register tools but have no way to say they are still registering.
    context.waitForToolsUntil?.(registered);
    return () => controller.abort();
  }, [navigate]);
}
