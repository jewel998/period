import { FORECAST_CYCLES } from "@period/core/constants/cycle-limits";
import type { Forecast } from "@period/core/types/forecast";
import type { LocalDate } from "@period/core/types/local-date";
import { addDays, diffDays } from "@period/core/utils/date/local-date";

/** The words on the events. A discreet look gives plain ones, so nothing in her calendar says what it is about. */
export interface CalendarNames {
  period: string;
  fertile: string;
}

const compact = (date: LocalDate) => date.replaceAll("-", "");

/** A stamp such as `20261209T101500Z` from a moment. */
const stamp = (now: Date) =>
  now.toISOString().replaceAll("-", "").replaceAll(":", "").slice(0, 15) + "Z";

/** Text in a calendar file: a backslash, a semicolon, a comma and a new line each need a backslash. */
const escapeText = (text: string) =>
  text
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\n", "\\n");

function event(input: {
  uid: string;
  first: LocalDate;
  last: LocalDate;
  title: string;
  now: Date;
}) {
  return [
    "BEGIN:VEVENT",
    `UID:${input.uid}`,
    `DTSTAMP:${stamp(input.now)}`,
    // A date-only event ends the day after its last day.
    `DTSTART;VALUE=DATE:${compact(input.first)}`,
    `DTEND;VALUE=DATE:${compact(addDays(input.last, 1))}`,
    `SUMMARY:${escapeText(input.title)}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

/** Runs of consecutive dates, from a sorted list. */
function runs(dates: readonly LocalDate[]): { first: LocalDate; last: LocalDate }[] {
  const result: { first: LocalDate; last: LocalDate }[] = [];
  for (const date of dates) {
    const current = result.at(-1);
    if (current && diffDays(date, current.last) === 1) current.last = date;
    else result.push({ first: date, last: date });
  }
  return result;
}

/**
 * The next periods and fertile windows as an iCalendar file that any calendar app can import, or `null` when the
 * forecast has nothing to say (nothing logged, paused, or a period that is late). Each event is date-only and has a
 * stable id, so importing a newer file again updates the events in most calendar apps. It is a snapshot: it goes
 * stale as the forecast changes, and nothing in it comes from anyone but her own forecast.
 */
export function buildCalendarFile(input: {
  forecast: Forecast;
  names: CalendarNames;
  now: Date;
}): string | null {
  const { forecast, names, now } = input;
  if (forecast.status !== "ok" || forecast.nextStarts.length === 0) return null;

  const lines: string[] = [];
  // A calendar app shows one exact date, so only the periods whose dates are fairly firm go in. Later ones are in the app,
  // with their ranges.
  for (const start of forecast.nextStarts.slice(0, FORECAST_CYCLES)) {
    lines.push(
      ...event({
        uid: `period-start-${start.median}@period.app`,
        first: start.median,
        last: addDays(start.median, forecast.period.expectedDays - 1),
        title: names.period,
        now,
      }),
    );
  }
  const likely = forecast.fertile.days
    .filter((d) => d.level === "likely")
    .map((d) => d.date)
    .toSorted();
  for (const run of runs(likely)) {
    lines.push(
      ...event({
        uid: `period-fertile-${run.first}@period.app`,
        first: run.first,
        last: run.last,
        title: names.fertile,
        now,
      }),
    );
  }

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//period//forecast//EN",
    "CALSCALE:GREGORIAN",
    ...lines,
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** A file name for the download, such as `period-calendar-2026-12-09.ics`. */
export const calendarFileName = (today: string): string => `period-calendar-${today}.ics`;
