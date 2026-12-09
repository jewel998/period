import type { LocalDate } from "@period/core/types/local-date";
import { isLocalDate } from "@period/core/utils/date/local-date";

/** How many days a month has, in any year. February 29 exists only in leap years. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * A civil date, from the day, month and year the person picked. `null` until all three are
 * chosen, or if the day does not exist in that month (31 February).
 */
export function dateFromParts(parts: {
  day: string;
  month: string;
  year: string;
}): LocalDate | null {
  if (!parts.day || !parts.month || !parts.year) return null;
  const day = Number(parts.day);
  const month = Number(parts.month);
  const year = Number(parts.year);
  if (day > daysInMonth(year, month)) return null;
  const date = `${year}-${pad(month)}-${pad(day)}`;
  return isLocalDate(date) ? date : null;
}
