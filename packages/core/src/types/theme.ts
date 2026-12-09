import type { Confidence } from "./forecast.ts";
import type { LocalDate } from "./local-date.ts";
import type { PredictedMood } from "./mood.ts";
import type { MoodCategory } from "./profile.ts";

export type AdaptiveMode = "off" | "logged" | "logged+predicted";

export interface ThemePrefs {
  adaptive: AdaptiveMode;
  baseThemeId: string;
  /** Palette to apply for each mood category, when adaptive theming picks one. */
  moodMap: Record<MoodCategory, string>;
}

export type ThemeReason = "discreet" | "override" | "off" | "logged" | "predicted" | "base";

/** `decideTheme`'s result: what `ThemeApplier` reads to apply the palette. */
export interface ThemeDecision {
  themeId: string;
  reason: ThemeReason;
  /** Only set when `reason` is `"predicted"`. */
  confidence?: Confidence;
}

/** Today's decision so far, so a predicted theme does not flip again later the same day without a log. */
export interface PreviousThemeDecision {
  date: LocalDate;
  decision: ThemeDecision;
}

export interface DecideThemeInput {
  prefs: ThemePrefs;
  /** Settings' discreet mode: always the mono palette, whatever else is true. */
  discreet: boolean;
  /** "Not today": one tap back to the base palette, for today only. */
  overrideToday: boolean;
  loggedToday?: MoodCategory;
  predicted?: PredictedMood;
  today: LocalDate;
  previous?: PreviousThemeDecision;
}
