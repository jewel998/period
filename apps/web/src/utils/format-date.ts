import type { LocalDate } from "@period/core/types/local-date";

/**
 * A civil date written for a language, such as "9 December" or "December 9" ("Dec 9" when `short`). It reads the date as a
 * day on the calendar, not a moment, so the device's time zone can never move it a day.
 */
export function formatCivilDate(
  date: LocalDate,
  locale: string,
  options: { weekday?: boolean; year?: boolean; short?: boolean } = {},
): string {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: options.short ? "short" : "long",
    ...(options.weekday ? { weekday: "long" } : {}),
    ...(options.year ? { year: "numeric" } : {}),
  }).format(Date.UTC(year, month - 1, day));
}

function toMs(date: LocalDate): number {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return Date.UTC(year, month - 1, day);
}

/**
 * Two civil dates as a short range in a language, such as "Dec 28 – 30", or one date when they are the same day. It
 * reads the dates as days on the calendar, so the device's time zone can never move them.
 */
export function formatCivilRange(from: LocalDate, to: LocalDate, locale: string): string {
  const format = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
  if (from === to) return format.format(toMs(from));
  // Across a year end the browser adds both years, which a short range does not need.
  if (from.slice(0, 4) !== to.slice(0, 4))
    return `${format.format(toMs(from))} – ${format.format(toMs(to))}`;
  return format.formatRange(toMs(from), toMs(to));
}
