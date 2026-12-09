import { BIRTH_YEAR_SPAN } from "../constants/age.ts";
import type { YearMonth } from "../types/year-month.ts";

const monthIndex = (ym: YearMonth) => ym.year * 12 + ym.month;

/**
 * Whether someone born in `born` is at least `minAge`. We only ask for month and year, so this is
 * deliberately conservative: the month of the birthday must be fully over. It never lets a
 * 15-year-old through, and may ask someone who turns 16 this month to come back next month.
 */
export function isAtLeastAge(born: YearMonth, today: YearMonth, minAge: number): boolean {
  return monthIndex(today) > monthIndex({ year: born.year + minAge, month: born.month });
}

/** Birth years to offer, newest first. */
export function birthYearOptions(today: YearMonth): number[] {
  return Array.from({ length: BIRTH_YEAR_SPAN + 1 }, (_, i) => today.year - i);
}
