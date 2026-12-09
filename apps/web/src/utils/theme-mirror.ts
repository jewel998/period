import type { LocalDate } from "@period/core/types/local-date";
import type { ThemeDecision, PreviousThemeDecision } from "@period/core/types/theme";
import { isLocalDate } from "@period/core/utils/date/local-date";

/**
 * Where the day's colour is kept, so the next start paints it before the app loads (`theme-boot.js` reads the
 * same key) and a predicted colour is not decided twice in one day.
 */
export const THEME_MIRROR_KEY = "period:theme-applied";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const REASONS: readonly string[] = ["discreet", "override", "off", "logged", "predicted", "base"];

/** The saved decision, or `null` when there is none or it is damaged. */
export function readThemeMirror(storage: KeyValueStorage): PreviousThemeDecision | null {
  try {
    const raw = storage.getItem(THEME_MIRROR_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!isRecord(parsed) || typeof parsed.date !== "string" || !isLocalDate(parsed.date)) {
      return null;
    }
    const decision = parsed.decision;
    if (
      !isRecord(decision) ||
      typeof decision.themeId !== "string" ||
      typeof decision.reason !== "string" ||
      !REASONS.includes(decision.reason)
    ) {
      return null;
    }
    const known = decision.reason as ThemeDecision["reason"];
    const confidence = decision.confidence;
    return {
      date: parsed.date,
      decision: {
        themeId: decision.themeId,
        reason: known,
        ...(confidence === "medium" || confidence === "high" ? { confidence } : {}),
      },
    };
  } catch {
    return null;
  }
}

export function writeThemeMirror(
  storage: KeyValueStorage,
  date: LocalDate,
  decision: ThemeDecision,
): void {
  try {
    storage.setItem(THEME_MIRROR_KEY, JSON.stringify({ date, decision }));
  } catch {
    // Storage can be full or blocked. The colour still applies for this visit.
  }
}
