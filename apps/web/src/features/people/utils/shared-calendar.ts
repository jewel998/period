import type { LocalDate } from "@period/core/types/local-date";
import type { ViewWindow } from "@period/core/types/shared-views";
import type { CalendarDayState } from "@period/core/utils/cycle/calendar-day";
import { diffDays, isLocalDate } from "@period/core/utils/date/local-date";
import type { DocData } from "@period/firebase/types/doc-store";

/** What the person shared with her, as dates she can draw on a calendar. Everything in it has been checked. */
export interface SharedWindows {
  /** The next periods, nearest first: the days it is likely on, and the days around them it could shift to. */
  periods: { likely: ViewWindow; possible: ViewWindow }[];
  /** Their cycles vary, so the periods are wider guesses. */
  irregular: boolean;
  /** The fertile windows, when she was given them and cycles are regular enough to say. */
  fertile: { ovulation: ViewWindow; fertile: ViewWindow }[];
  /** She was given the fertile days, but cycles vary too much to say when they are. */
  fertileHidden: boolean;
}

/** The most windows read from one view, and the longest one. A view that is bigger is not one the app wrote. */
const MOST_WINDOWS = 7;
const LONGEST_WINDOW_DAYS = 45;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isDate = (value: unknown): value is LocalDate =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && isLocalDate(value);

/** A window of dates, or `null` when it is not one: a date is not a date, it runs backwards or it is far too long. */
function windowOf(value: unknown): ViewWindow | null {
  if (!isRecord(value) || !isDate(value.start) || !isDate(value.end)) return null;
  const span = diffDays(value.end, value.start);
  return span >= 0 && span < LONGEST_WINDOW_DAYS ? { start: value.start, end: value.end } : null;
}

/**
 * The windows in the views someone shared, read the way the app reads every view from another phone: each is checked
 * before it is used, and one that does not fit its shape is left out and never drawn.
 */
export function sharedWindows(views: Record<string, DocData>): SharedWindows {
  const periods: SharedWindows["periods"] = [];
  const cycles = views["period-window"]?.cycles;
  if (Array.isArray(cycles)) {
    for (const cycle of cycles.slice(0, MOST_WINDOWS)) {
      if (!isRecord(cycle)) continue;
      const likely = windowOf(cycle.likely);
      const possible = windowOf(cycle.possible);
      if (likely && possible) periods.push({ likely, possible });
    }
  }

  const fertileView = views["fertility-window"];
  const fertile: SharedWindows["fertile"] = [];
  const windows = fertileView?.windows;
  if (fertileView?.suppressed !== true && Array.isArray(windows)) {
    for (const entry of windows.slice(0, MOST_WINDOWS)) {
      if (!isRecord(entry)) continue;
      const ovulation = windowOf(entry.ovulation);
      const days = windowOf(entry.fertile);
      if (ovulation && days) fertile.push({ ovulation, fertile: days });
    }
  }

  return {
    periods,
    irregular: views["period-window"]?.irregular === true,
    fertile,
    fertileHidden: fertileView?.suppressed === true,
  };
}

const within = (date: LocalDate, window: ViewWindow) => date >= window.start && date <= window.end;

/**
 * What a day is on their calendar, with the same states and the same look as on her own. The darkest period days come
 * first, then the days around them, then the fertile days. A day that is none of these is not marked.
 */
export function sharedDayState(date: LocalDate, shared: SharedWindows): CalendarDayState {
  if (shared.periods.some((p) => within(date, p.likely))) return "likely-period";
  if (shared.periods.some((p) => within(date, p.possible))) return "possible-period";
  if (shared.fertile.some((f) => within(date, f.fertile))) return "fertile-likely";
  if (shared.fertile.some((f) => within(date, f.ovulation))) return "fertile-possible";
  return "none";
}

/** The last day any window reaches, or `null` when there are none. */
export function lastSharedDate(shared: SharedWindows): LocalDate | null {
  const ends = [
    ...shared.periods.map((p) => p.possible.end),
    ...shared.fertile.map((f) => f.ovulation.end),
    ...shared.fertile.map((f) => f.fertile.end),
  ];
  return ends.length === 0 ? null : ends.reduce((a, b) => (a > b ? a : b));
}

/** Whether there is anything to draw. */
export const hasSharedCalendar = (shared: SharedWindows): boolean =>
  shared.periods.length > 0 || shared.fertile.length > 0;
