import type { LocalDate } from "@period/core/types/local-date";

/**
 * A civil date written for a language, such as "9 December" or "December 9". It reads the date as a
 * day on the calendar, not a moment, so the device's time zone can never move it a day.
 */
export function formatCivilDate(
  date: LocalDate,
  locale: string,
  options: { weekday?: boolean; year?: boolean } = {},
): string {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    ...(options.weekday ? { weekday: "long" } : {}),
    ...(options.year ? { year: "numeric" } : {}),
  }).format(Date.UTC(year, month - 1, day));
}
