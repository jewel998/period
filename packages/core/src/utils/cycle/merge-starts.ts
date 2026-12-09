import { PATTERN_MAX_STARTS } from "../../constants/cycle-limits.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { diffDays } from "../date/local-date.ts";

/** A bleeding run that began before the window looks like a start on its first day. */
const BOUNDARY_DAYS = 14;

/**
 * Combine the stored history with starts freshly derived from the days that are cached on the
 * device (those on or after `windowStart`). Stored starts older than the window are kept, because
 * the raw days are gone. Starts inside the window are replaced by the derived ones, so a
 * correction to a recent day takes effect.
 */
export function mergeStarts(
  stored: readonly StartRecord[],
  derived: readonly StartRecord[],
  windowStart: LocalDate,
): StartRecord[] {
  const older = stored.filter((s) => s.date < windowStart);
  const lastOlder = older.at(-1);
  const inside = derived.filter((s) => s.date >= windowStart);
  const first = inside[0];
  // The first derived start on the window's first day may be the tail of an older period.
  const clipped =
    first !== undefined &&
    first.date === windowStart &&
    lastOlder !== undefined &&
    diffDays(first.date, lastOlder.date) <= BOUNDARY_DAYS
      ? inside.slice(1)
      : inside;
  const merged = [...older, ...clipped];
  return merged.slice(-PATTERN_MAX_STARTS);
}
