import type { Forecast } from "@period/core/types/forecast";
import { diffDays } from "@period/core/utils/date/local-date";

/** The cycle as one row of days, for the strip on Today. Every number is a cycle day, where 1 is the first day of the period. */
export interface CycleStrip {
  /** How many days the strip spans: her usual cycle, or more if today is already past it. */
  total: number;
  /** The days of the period, from 1. */
  period: { from: number; to: number };
  /** The likely fertile days, or `null` when the forecast does not show any. */
  fertile: { from: number; to: number } | null;
  /** Today's cycle day, kept inside the strip. */
  today: number;
}

/** The strip for a forecast, or `null` when it has no cycle day to place (nothing logged, or paused). */
export function cycleStrip(forecast: Forecast): CycleStrip | null {
  const { cycleDay, anchor } = forecast;
  if (cycleDay === null || anchor === null) return null;
  const expected = forecast.period.expectedDays;
  const total = Math.max(Math.round(forecast.cycle.median), expected + 1, cycleDay);

  // The first run of likely fertile days after the anchor. The forecast lists later cycles too.
  const likely = forecast.fertile.days
    .filter((d) => d.level === "likely")
    .map((d) => diffDays(d.date, anchor.date) + 1)
    .filter((day) => day >= 1 && day <= total);
  let fertile: CycleStrip["fertile"] = null;
  const first = likely[0];
  if (first !== undefined) {
    let last = first;
    for (const day of likely.slice(1)) {
      if (day === last + 1) last = day;
      else break;
    }
    fertile = { from: first, to: last };
  }
  return { total, period: { from: 1, to: Math.min(expected, total) }, fertile, today: cycleDay };
}
