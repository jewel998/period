import { MONO_THEME_ID } from "../../constants/theme.ts";
import type { DecideThemeInput, ThemeDecision } from "../../types/theme.ts";

/**
 * Which palette to apply, as a decision table, first match wins. Pure: the same inputs always
 * give the same decision. LLD section 11.
 *
 * 1. Discreet mode -> mono.
 * 2. "Not today" override -> the base palette.
 * 3. Adaptive theming is off -> the base palette.
 * 4. A mood is logged today -> that mood's palette. A log always beats a prediction.
 * 5. Adaptive theming includes predictions, and the prediction has medium or high confidence ->
 *    that mood's palette, decided once for `today` and not flipped again later the same day
 *    without a log.
 * 6. Otherwise -> the base palette.
 */
export function decideTheme(input: DecideThemeInput): ThemeDecision {
  const { prefs, discreet, overrideToday, loggedToday, predicted, today, previous } = input;

  if (discreet) return { themeId: MONO_THEME_ID, reason: "discreet" };
  if (overrideToday) return { themeId: prefs.baseThemeId, reason: "override" };
  if (prefs.adaptive === "off") return { themeId: prefs.baseThemeId, reason: "off" };
  if (loggedToday !== undefined) {
    return { themeId: prefs.moodMap[loggedToday], reason: "logged" };
  }

  if (
    prefs.adaptive === "logged+predicted" &&
    predicted !== undefined &&
    predicted.confidence !== "low"
  ) {
    const locked =
      previous !== undefined && previous.date === today && previous.decision.reason === "predicted";
    if (locked) return previous.decision;
    return {
      themeId: prefs.moodMap[predicted.category],
      reason: "predicted",
      confidence: predicted.confidence,
    };
  }

  return { themeId: prefs.baseThemeId, reason: "base" };
}
