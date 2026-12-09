import type { LocalDate } from "./local-date.ts";

/** One period start. `periodDays` is `null` while the period is ongoing or unknown. */
export interface StartRecord {
  date: LocalDate;
  periodDays: number | null;
}

/**
 * The person's answer to "Did you miss a period around this date?", keyed by the later start of
 * the interval. `real`: the long gap is a real cycle. `skipped`: a period went unlogged.
 * `not-started`: keyed by an assumed start, her answer that the period has not come yet.
 */
export type IntervalNote = "real" | "skipped" | "not-started";

/**
 * Small derived history kept in `users/{uid}/patterns/cycle-history`. It is always cached on the
 * device, so prediction works offline with the full learned history even though raw day data is
 * cached for only about 120 days.
 */
export interface CyclePattern {
  version: 1;
  starts: StartRecord[];
  notes: Record<LocalDate, IntervalNote>;
}
