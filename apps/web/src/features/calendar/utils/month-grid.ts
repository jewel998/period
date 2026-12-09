import type { LocalDate } from "@period/core/types/local-date";
import { addDays, toEpochDay } from "@period/core/utils/date/local-date";

import { daysInMonth } from "../../../utils/date-parts.ts";

export interface GridDay {
  date: LocalDate;
  /** `false` for the days of the neighbouring months that fill out the first and last week. */
  inMonth: boolean;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** The first day of a month, from a year and a month number (1 to 12). */
export const firstOfMonth = (year: number, month: number): LocalDate =>
  `${String(year).padStart(4, "0")}-${pad(month)}-01`;

/** The last day of a month. */
export const lastOfMonth = (year: number, month: number): LocalDate =>
  `${String(year).padStart(4, "0")}-${pad(month)}-${pad(daysInMonth(year, month))}`;

/** The weekday of a date, from 1 (Monday) to 7 (Sunday). 1970-01-01 was a Thursday. */
export function isoWeekday(date: LocalDate): number {
  return ((((toEpochDay(date) + 3) % 7) + 7) % 7) + 1;
}

/** The month before or after `(year, month)`, moved by `step` months. */
export function shiftMonth(
  year: number,
  month: number,
  step: number,
): { year: number; month: number } {
  const index = year * 12 + (month - 1) + step;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/**
 * The weeks of a month, each of seven days, starting on `firstDay` (1 is Monday, 7 is Sunday). The
 * first and last week are filled out with days of the neighbouring months, marked `inMonth: false`.
 */
export function monthWeeks(year: number, month: number, firstDay: number): GridDay[][] {
  const first = firstOfMonth(year, month);
  const lead = (isoWeekday(first) - firstDay + 7) % 7;
  const count = daysInMonth(year, month);
  const weeks = Math.ceil((lead + count) / 7);
  const start = addDays(first, -lead);
  return Array.from({ length: weeks }, (_week, week) =>
    Array.from({ length: 7 }, (_day, day) => {
      const date = addDays(start, week * 7 + day);
      return { date, inMonth: date >= first && date <= lastOfMonth(year, month) };
    }),
  );
}
