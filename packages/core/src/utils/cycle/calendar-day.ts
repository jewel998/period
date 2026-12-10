import {
  CALENDAR_BAND_MAX_SPAN_DAYS,
  CALENDAR_RUN_MAX_SPAN_DAYS,
  CALENDAR_WIDEST_MAX_SPAN_DAYS,
} from "../../constants/cycle-limits.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { DateRange, Forecast, StartForecast } from "../../types/forecast.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays, diffDays } from "../date/local-date.ts";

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

interface DrawnPeriod {
  start: StartForecast;
  /** The best-guess run is drawn. */
  run: boolean;
  /** The days the start could shift to are drawn. */
  band: boolean;
  /** The widest range is drawn. */
  widest: boolean;
}

const span = (range: DateRange) => diffDays(range.to, range.from);

/**
 * What the calendar draws for each forecast period. The next period is drawn in full. A later one has wider ranges, and
 * each is drawn only while it is narrow enough to mean something, so a calendar six months out is not shaded from edge
 * to edge. A regular cycle keeps its bands further than an irregular one, as it should.
 */
function drawnPeriods(forecast: Forecast): DrawnPeriod[] {
  if (forecast.status === "paused") return [];
  return forecast.nextStarts.map((start) =>
    start.cycle === 1
      ? { start, run: true, band: true, widest: true }
      : {
          start,
          run: span(start.likely) <= CALENDAR_RUN_MAX_SPAN_DAYS,
          band: span(start.likely) <= CALENDAR_BAND_MAX_SPAN_DAYS,
          widest: span(start.possible) <= CALENDAR_WIDEST_MAX_SPAN_DAYS,
        },
  );
}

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

  // Every period the forecast reaches, up to about six months. Each state is checked for all of them before the next,
  // less certain state, so a near period's darker days are never covered by a far period's wide band.
  const periods = drawnPeriods(forecast);
  // The best guess is one run of her usual length from the median start. The days around it, which the start could
  // shift to, are lighter. The widest range holds the start nine times in ten, and is drawn lightest of all: the
  // middle half alone holds it only about half the time, so leaving the rest out would promise too much.
  if (
    periods.some(
      (p) => p.run && date >= p.start.median && date <= addDays(p.start.median, expected - 1),
    )
  ) {
    return "likely-period";
  }
  if (
    periods.some(
      (p) =>
        p.band && date >= p.start.likely.from && date <= addDays(p.start.likely.to, expected - 1),
    )
  ) {
    return "possible-period";
  }
  if (
    periods.some(
      (p) =>
        p.widest &&
        date >= p.start.possible.from &&
        date <= addDays(p.start.possible.to, expected - 1),
    )
  ) {
    return "less-likely-period";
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
