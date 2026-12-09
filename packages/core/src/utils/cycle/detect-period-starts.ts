import { MAX_PERIOD_DAYS, MIN_CYCLE_DAYS } from "../../constants/cycle-limits.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { DayEntry } from "../../types/day-entry.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { diffDays } from "../date/local-date.ts";

const BLEEDING = new Set(["light", "medium", "heavy"]);

/**
 * The days that belong to a period. Logged flow days that sit within `bleedGapTolerance` days of each other form a
 * run, and a run is a period when it holds at least one day of real bleeding (light, medium or heavy). Spotting in
 * such a run is part of the period: the spotting before the flow starts it, and the spotting as it tails off ends
 * it. Spotting on its own, with no bleeding near it, is not a period.
 */
function periodDays(days: readonly DayEntry[], tolerance: number): LocalDate[] {
  const flowDays = days
    .filter((d) => d.flow !== undefined)
    .toSorted((a, b) => a.date.localeCompare(b.date));
  const result: LocalDate[] = [];
  let run: DayEntry[] = [];
  const close = () => {
    if (run.some((d) => d.flow !== undefined && BLEEDING.has(d.flow))) {
      result.push(...run.map((d) => d.date));
    }
    run = [];
  };
  for (const day of flowDays) {
    const last = run.at(-1);
    if (last && diffDays(day.date, last.date) - 1 > tolerance) close();
    run.push(day);
  }
  close();
  return result;
}

/**
 * Period starts and lengths from logged days.
 *
 * Consecutive bleeding days, allowing `bleedGapTolerance` days without bleeding, form one run and
 * the first day of a run is a start. Spotting counts when it is part of such a run (see `periodDays`). A start the
 * person marked `not-start` is removed, and one marked `start` is added when it can be one (see below).
 */
export function detectPeriodStarts(
  days: readonly DayEntry[],
  profile: Pick<CycleProfile, "bleedGapTolerance">,
  today: LocalDate,
): StartRecord[] {
  const bleeding = periodDays(days, profile.bleedGapTolerance);
  const bleedSet = new Set(bleeding);

  const starts = new Set<LocalDate>();
  let previous: LocalDate | null = null;
  for (const date of bleeding) {
    if (previous === null || diffDays(date, previous) - 1 > profile.bleedGapTolerance) {
      starts.add(date);
    }
    previous = date;
  }
  // A start she took away stays away, and then a start she marked herself is only kept when it can be one: not so close
  // to another start that the two would make a cycle shorter than any real one. Without this, marking the day after a
  // start as a start too would give a cycle of one day. Taking the old start away first is how she moves a start to a
  // later day.
  for (const d of days) {
    if (d.startOverride === "not-start") starts.delete(d.date);
  }
  const marked = days
    .filter((d) => d.startOverride === "start" && !starts.has(d.date))
    .map((d) => d.date)
    .toSorted();
  for (const date of marked) {
    const tooClose = [...starts].some((s) => Math.abs(diffDays(date, s)) < MIN_CYCLE_DAYS);
    if (!tooClose) starts.add(date);
  }

  const sorted = [...starts].toSorted();
  return sorted.map((date, i) => {
    const next = sorted[i + 1];
    if (!bleedSet.has(date)) return { date, periodDays: null };
    // Walk forward through bleeding days, bridging gaps up to the tolerance.
    let end = date;
    let cursor = date;
    for (const b of bleeding) {
      if (b <= date) continue;
      if (next !== undefined && b >= next) break;
      if (diffDays(b, cursor) - 1 > profile.bleedGapTolerance) break;
      cursor = b;
      end = b;
    }
    const ongoing = diffDays(today, end) <= profile.bleedGapTolerance;
    const length = diffDays(end, date) + 1;
    if (ongoing || length > MAX_PERIOD_DAYS) return { date, periodDays: null };
    return { date, periodDays: length };
  });
}
