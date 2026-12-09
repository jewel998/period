import { DEFAULT_MOOD_THEMES, DEFAULT_THEME_ID } from "@period/core/constants/theme";
import type { ThemeDecision } from "@period/core/types/theme";
import { categorizeMood } from "@period/core/utils/mood/categorize-mood";
import { decideTheme } from "@period/core/utils/theme/decide-theme";
import { useEffect, useMemo } from "react";

import { useClockStore } from "../stores/clock-store.ts";
import { useCycleStore } from "../stores/cycle-store.ts";
import { useMoodStore } from "../stores/mood-store.ts";
import { usePrefsStore } from "../stores/prefs-store.ts";
import type { ThemeView } from "../types/theme-view.ts";
import { predictedMoodToday } from "../utils/predicted-mood-today.ts";
import { readThemeMirror, writeThemeMirror } from "../utils/theme-mirror.ts";
import { useForecast } from "./use-forecast.ts";
import { useProfile } from "./use-profile.ts";

/**
 * The palette the app wears today and why. It follows the decision table in the LLD: discreet first, then "Not
 * today", then whether colours follow her mood at all, then the mood she logged, then the mood her own logs lean
 * towards for this part of her cycle. A predicted colour is decided once a day and kept, so it never flickers,
 * and the day's colour is saved so the next start paints it before the app loads. Nothing here leaves the device.
 */
export function useThemeDecision(): ThemeView {
  const today = useClockStore((s) => s.today);
  const adaptive = usePrefsStore((s) => s.adaptive);
  const base = usePrefsStore((s) => s.theme);
  const discreet = usePrefsStore((s) => s.discreet);
  const notToday = usePrefsStore((s) => s.notToday);
  const moods = useMoodStore((s) => s.logs);
  const cycle = useCycleStore((s) => s.profile);
  const days = useCycleStore((s) => s.days);
  const { profile } = useProfile();
  const forecast = useForecast();
  // What was decided earlier today is read from the saved mirror, so a predicted colour stays as it was.
  const previous = readThemeMirror(localStorage);

  const logged = moods.find((m) => m.date === today);
  const loggedToday = logged ? categorizeMood(logged) : null;

  const predicted = useMemo(
    () =>
      adaptive === "logged+predicted" && profile?.tracksCycle
        ? predictedMoodToday({ cycle, forecast, days, moods, today })
        : undefined,
    [adaptive, profile?.tracksCycle, cycle, forecast, days, moods, today],
  );

  const decision = decideTheme({
    prefs: {
      adaptive,
      baseThemeId: base ?? DEFAULT_THEME_ID,
      moodMap: DEFAULT_MOOD_THEMES,
    },
    discreet,
    overrideToday: notToday === today,
    loggedToday: loggedToday ?? undefined,
    predicted,
    today,
    previous: previous ?? undefined,
  });

  const { themeId, reason, confidence } = decision;
  useEffect(() => {
    const kept: ThemeDecision = { themeId, reason, ...(confidence ? { confidence } : {}) };
    writeThemeMirror(localStorage, today, kept);
  }, [today, themeId, reason, confidence]);

  const cycles = predicted?.reasons[0]?.params.cycles;
  const evidenceCycles = reason === "predicted" && cycles !== undefined ? Number(cycles) : null;
  return useMemo(
    () => ({
      decision: { themeId, reason, ...(confidence ? { confidence } : {}) },
      loggedToday,
      evidenceCycles,
    }),
    [themeId, reason, confidence, loggedToday, evidenceCycles],
  );
}
