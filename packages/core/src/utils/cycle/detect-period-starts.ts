import { MAX_PERIOD_DAYS } from "../../constants/cycle-limits.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { DayEntry } from "../../types/day-entry.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { diffDays } from "../date/local-date.ts";

const BLEEDING = new Set(["light", "medium", "heavy"]);

/**
 * Period starts and lengths from logged days.
 *
 * Consecutive bleeding days, allowing `bleedGapTolerance` days without bleeding, form one run and
 * the first day of a run is a start. Spotting does not count as bleeding. A start the person
 * marked `start` is added, one marked `not-start` is removed.
 */
export function detectPeriodStarts(
  days: readonly DayEntry[],
  profile: Pick<CycleProfile, "bleedGapTolerance">,
  today: LocalDate,
): StartRecord[] {
  const bleeding = days
    .filter((d) => d.flow !== undefined && BLEEDING.has(d.flow))
    .map((d) => d.date)
    .toSorted();
  const bleedSet = new Set(bleeding);

  const starts = new Set<LocalDate>();
  let previous: LocalDate | null = null;
  for (const date of bleeding) {
    if (previous === null || diffDays(date, previous) - 1 > profile.bleedGapTolerance) {
      starts.add(date);
    }
    previous = date;
  }
  for (const d of days) {
    if (d.startOverride === "start") starts.add(d.date);
    if (d.startOverride === "not-start") starts.delete(d.date);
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
