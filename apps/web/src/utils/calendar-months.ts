import type { LocalDate } from "@period/core/types/local-date";

/** How far back the calendar goes: as far as a day can be logged. Ahead, the forecast's next cycles. */
export const CALENDAR_MONTHS_BACK = 12;
export const CALENDAR_MONTHS_AHEAD = 3;

/**
 * The months the calendar can show around `today`, oldest first, each as `2026-12`. These are the months that are kept
 * in step with the account, so a second device shows the same calendar.
 */
export function calendarMonths(today: LocalDate): string[] {
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const months: string[] = [];
  for (let step = -CALENDAR_MONTHS_BACK; step <= CALENDAR_MONTHS_AHEAD; step += 1) {
    const index = year * 12 + (month - 1) + step;
    const y = Math.floor(index / 12);
    const m = (index % 12) + 1;
    months.push(`${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}`);
  }
  return months;
}
