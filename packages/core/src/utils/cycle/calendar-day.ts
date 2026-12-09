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
 *   start. `possible-period`: the days around it that the start could shift to (the middle half of the chances).
 *   `less-likely-period`: the days past those that the start could still fall on (the middle nine in ten), drawn very
 *   lightly, because the start falls outside the marked days about half the time and the calendar must not say more
 *   than that.
 * - `fertile-likely`, `fertile-possible`: forecast fertile days.
 */
export type CalendarDayState =
  | "logged-period"
  | "assumed-period"
  | "likely-period"
  | "possible-period"
  | "less-likely-period"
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
    // The best guess is one run of her usual length from the median start. The days around it, which the start could
    // shift to, are lighter. The widest range holds the start nine times in ten, and is drawn lightest of all: the
    // middle half alone holds it only about half the time, so leaving the rest out would promise too much.
    if (date >= next.median && date <= addDays(next.median, expected - 1)) return "likely-period";
    if (date >= next.likely.from && date <= addDays(next.likely.to, expected - 1)) {
      return "possible-period";
    }
    if (date >= next.possible.from && date <= addDays(next.possible.to, expected - 1)) {
      return "less-likely-period";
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
  "less-likely-period": "period, less likely",
  "fertile-likely": "fertile, likely",
  "fertile-possible": "fertile, possible",
  none: null,
};
