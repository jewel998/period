import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { Forecast } from "../../types/forecast.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays } from "../date/local-date.ts";

/**
 * What a calendar day is. The calendar draws each state with its own pattern and the day's
 * accessible name says it in words, so no state depends on colour.
 *
 * - `logged-period`: she logged bleeding on or after a start she logged.
 * - `assumed-period`: a period was due, nothing was logged, and the app assumes it happened.
 * - `likely-period`: the best guess for the next period, as many days as her period usually lasts from the median
 *   start. `possible-period`: the days around it that the start could shift to (the likely range).
 * - `fertile-likely`, `fertile-possible`: forecast fertile days.
 */
export type CalendarDayState =
  | "logged-period"
  | "assumed-period"
  | "likely-period"
  | "possible-period"
  | "fertile-likely"
  | "fertile-possible"
  | "none";

/** Every state a day can have, most certain first. A day gets the first one that applies. */
export function calendarDayState(
  date: LocalDate,
  starts: readonly StartRecord[],
  forecast: Forecast,
): CalendarDayState {
  const expected = forecast.period.expectedDays;

  for (const s of starts) {
    const length = s.periodDays ?? expected;
    if (date >= s.date && date <= addDays(s.date, length - 1)) return "logged-period";
  }
  for (const a of forecast.assumed) {
    if (a.days.includes(date)) return "assumed-period";
  }

  const next = forecast.nextStarts[0];
  if (next && forecast.status !== "paused") {
    // The best guess is one run of her usual length from the median start, so the calendar shows where the period is
    // most likely to be. The days around it, which the start could shift to, are lighter. The widest range, which
    // holds the start nine times in ten, is not drawn: it is wide when her history is thin, and a wide band on the
    // calendar reads as "anywhere". The forecast text and the day's own sheet still give it.
    if (date >= next.median && date <= addDays(next.median, expected - 1)) return "likely-period";
    if (date >= next.likely.from && date <= addDays(next.likely.to, expected - 1)) {
      return "possible-period";
    }
  }
  const fertile = forecast.fertile.days.find((d) => d.date === date);
  if (fertile) return fertile.level === "likely" ? "fertile-likely" : "fertile-possible";
  return "none";
}

/** The words for a day, for the accessible name and the long-press label. */
export const CALENDAR_DAY_WORDS: Record<CalendarDayState, string | null> = {
  "logged-period": "period, logged",
  "assumed-period": "period, assumed, not logged",
  "likely-period": "period, likely",
  "possible-period": "period, possible",
  "fertile-likely": "fertile, likely",
  "fertile-possible": "fertile, possible",
  none: null,
};
