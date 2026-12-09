import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { Forecast } from "../../types/forecast.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays, diffDays } from "../date/local-date.ts";

export type Phase = "menstrual" | "fertile" | "luteal" | "follicular" | "unknown";
/** What a viewer with the `phase` scope may see. Never more detailed than this. */
export type CoarsePhase = "menstrual" | "premenstrual" | "between";

const PREMENSTRUAL_DAYS = 5;

/** The phase of one date, from logged starts and the forecast. */
export function phaseOn(
  date: LocalDate,
  starts: readonly StartRecord[],
  forecast: Forecast,
): Phase {
  if (forecast.status === "paused" || forecast.status === "no-data") return "unknown";
  const expectedDays = forecast.period.expectedDays;
  for (const s of starts) {
    const length = s.periodDays ?? expectedDays;
    if (date >= s.date && date <= addDays(s.date, length - 1)) return "menstrual";
  }
  for (const a of forecast.assumed) {
    if (a.days.includes(date)) return "menstrual";
  }
  const predicted = forecast.nextStarts[0];
  if (
    predicted &&
    date >= predicted.median &&
    date <= addDays(predicted.median, expectedDays - 1)
  ) {
    return "menstrual";
  }
  if (forecast.fertile.days.some((d) => d.date === date && d.level === "likely")) return "fertile";
  const ovulation = forecast.ovulations[0];
  if (ovulation && date > ovulation.median) return "luteal";
  return "follicular";
}

export function coarsePhaseOn(
  date: LocalDate,
  starts: readonly StartRecord[],
  forecast: Forecast,
): CoarsePhase {
  if (phaseOn(date, starts, forecast) === "menstrual") return "menstrual";
  const predicted = forecast.nextStarts[0];
  if (predicted) {
    const until = diffDays(predicted.median, date);
    if (until > 0 && until <= PREMENSTRUAL_DAYS) return "premenstrual";
  }
  return "between";
}
