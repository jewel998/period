import { CACHE_WINDOW_DAYS } from "../../constants/cache-window.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays } from "./local-date.ts";

export interface DateWindow {
  from: LocalDate;
  to: LocalDate;
}

/** The days kept in the device cache: 60 before today to 60 after, both included. */
export function cacheWindow(today: LocalDate): DateWindow {
  return { from: addDays(today, -CACHE_WINDOW_DAYS), to: addDays(today, CACHE_WINDOW_DAYS) };
}

/** Months (as "YYYY-MM") that touch the window. Each month is one Firestore document. */
export function cachedMonths(today: LocalDate): string[] {
  const { from, to } = cacheWindow(today);
  const months: string[] = [];
  let cursor = `${from.slice(0, 7)}-01`;
  while (cursor.slice(0, 7) <= to.slice(0, 7)) {
    months.push(cursor.slice(0, 7));
    const [y, m] = cursor.split("-").map(Number) as [number, number];
    cursor = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  }
  return months;
}

export function isInsideWindow(date: LocalDate, today: LocalDate): boolean {
  const { from, to } = cacheWindow(today);
  return date >= from && date <= to;
}
