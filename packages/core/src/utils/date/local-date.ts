import type { LocalDate } from "../../types/local-date.ts";

const PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/** Days since 1970-01-01 for a civil date. Arithmetic on this number has no time zone or DST. */
export function toEpochDay(date: LocalDate): number {
  const match = PATTERN.exec(date);
  if (!match) throw new RangeError(`Not a LocalDate: ${date}`);
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const ms = Date.UTC(year, month - 1, day);
  const back = new Date(ms);
  if (
    back.getUTCFullYear() !== year ||
    back.getUTCMonth() !== month - 1 ||
    back.getUTCDate() !== day
  ) {
    throw new RangeError(`Not a real date: ${date}`);
  }
  return Math.round(ms / MS_PER_DAY);
}

export function fromEpochDay(epochDay: number): LocalDate {
  const d = new Date(epochDay * MS_PER_DAY);
  const year = String(d.getUTCFullYear()).padStart(4, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date: LocalDate, days: number): LocalDate {
  return fromEpochDay(toEpochDay(date) + days);
}

/** `later - earlier` in whole days. */
export function diffDays(later: LocalDate, earlier: LocalDate): number {
  return toEpochDay(later) - toEpochDay(earlier);
}

export function isLocalDate(value: string): value is LocalDate {
  try {
    toEpochDay(value);
    return true;
  } catch {
    return false;
  }
}

/** Today's civil date in an IANA time zone. */
export function todayIn(timeZone: string, now: Date = new Date()): LocalDate {
  // Read the parts instead of trusting a locale's date layout, which differs between engines.
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    calendar: "gregory",
    numberingSystem: "latn",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year").padStart(4, "0")}-${get("month")}-${get("day")}`;
}
