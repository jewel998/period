import type { DayEntry, Flow } from "../../types/day-entry.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays, diffDays } from "../date/local-date.ts";

/** The most days in a row without a log that are filled in between two days of flow. */
export const MAX_FILL_DAYS = 6;

/** The most days back that "it started" can reach in one go. */
export const MAX_STARTED_DAYS_AGO = 7;

const RANK: Record<Flow, number> = { spotting: 0, light: 1, medium: 2, heavy: 3 };
const lighter = (a: Flow, b: Flow): Flow => (RANK[a] <= RANK[b] ? a : b);

/**
 * Every day to write when she logs flow on `entry.date`, so she does not have to log each day of a period by hand.
 *
 * - `startedDaysAgo` says the period began that many days before, and each of those days that has nothing logged gets
 *   the same flow. This is for a period she did not log as it happened.
 * - Days with nothing logged between this one and the nearest logged flow day (before or after) are filled in, when
 *   they are at most `MAX_FILL_DAYS` apart and no period start sits between them, with the lighter of the two flows.
 *   So logging the first and the last day of a period, or any day after a gap, completes it.
 *
 * A day that already has a log is never changed except the entry she is saving. The entry itself comes first.
 */
export function planPeriodDays(
  logged: readonly DayEntry[],
  entry: DayEntry,
  startedDaysAgo = 0,
): DayEntry[] {
  const flow = entry.flow;
  if (flow === undefined) return [entry];

  const byDate = new Map(logged.map((d) => [d.date, d]));
  const taken = (date: LocalDate) => byDate.has(date) && date !== entry.date;
  const plan: DayEntry[] = [entry];
  const planned = new Set<LocalDate>([entry.date]);
  const add = (date: LocalDate, withFlow: Flow) => {
    if (taken(date) || planned.has(date)) return;
    planned.add(date);
    plan.push({ date, flow: withFlow });
  };

  const back = Math.min(Math.max(Math.floor(startedDaysAgo), 0), MAX_STARTED_DAYS_AGO);
  for (let i = 1; i <= back; i += 1) add(addDays(entry.date, -i), flow);

  const dates = [...planned].toSorted();
  const first = dates[0] ?? entry.date;
  const last = dates.at(-1) ?? entry.date;

  const flowDays = logged.filter((d) => d.flow !== undefined && !planned.has(d.date));
  const before = flowDays.filter((d) => d.date < first).at(-1);
  const after = flowDays.find((d) => d.date > last);

  const startsBetween = (from: LocalDate, to: LocalDate) =>
    logged.some((d) => d.startOverride === "start" && d.date > from && d.date <= to);

  if (before?.flow && !startsBetween(before.date, first)) {
    const gap = diffDays(first, before.date) - 1;
    if (gap >= 1 && gap <= MAX_FILL_DAYS) {
      const fill = lighter(before.flow, plan.find((d) => d.date === first)?.flow ?? flow);
      for (let i = 1; i <= gap; i += 1) add(addDays(before.date, i), fill);
    }
  }
  if (after?.flow && !startsBetween(last, after.date)) {
    const gap = diffDays(after.date, last) - 1;
    if (gap >= 1 && gap <= MAX_FILL_DAYS) {
      const fill = lighter(after.flow, plan.find((d) => d.date === last)?.flow ?? flow);
      for (let i = 1; i <= gap; i += 1) add(addDays(last, i), fill);
    }
  }
  return plan;
}

/**
 * Whether a day of flow is logged close enough to `date` that the days between them are filled in on their own, so the
 * app already knows where this period began and has no need to ask. The day itself does not count.
 */
export function hasNearbyPeriod(logged: readonly DayEntry[], date: LocalDate): boolean {
  return logged.some(
    (d) =>
      d.flow !== undefined &&
      d.date !== date &&
      Math.abs(diffDays(d.date, date)) <= MAX_FILL_DAYS + 1,
  );
}
