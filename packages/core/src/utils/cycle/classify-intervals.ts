import {
  MAX_CYCLE_DAYS,
  MIN_CYCLE_DAYS,
  MISSED_LOG_RATIO,
  MISSED_LOG_TOLERANCE,
  SHORT_INTERVAL_DAYS,
  SHORT_INTERVAL_RATIO,
} from "../../constants/cycle-limits.ts";
import type { IntervalNote, StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { diffDays } from "../date/local-date.ts";
import { median } from "../stats/robust.ts";
import { priorWeight } from "./default-profile.ts";

export type IntervalFlag = "missed-log" | "long-gap" | "short" | "out-of-range" | "skipped";

export interface Interval {
  /** Start of the cycle this interval measures. */
  from: LocalDate;
  /** The next start, which is also the key for the person's note. */
  to: LocalDate;
  length: number;
  /** `null` means the interval is usable. */
  flag: IntervalFlag | null;
}

/**
 * Lengths between consecutive starts, with each one marked usable or not.
 *
 * Skipped tracking is the main source of wrong lengths: a missed period makes two cycles look like
 * one (Li et al. 2022). The reference length is the median of her own intervals, padded with her
 * stated usual length so a single odd interval cannot define "normal". An interval that is close to
 * a whole multiple of the reference is flagged `missed-log` and left out, never divided, so the app
 * asks instead of guessing.
 */
export function classifyIntervals(
  starts: readonly StartRecord[],
  notes: Readonly<Record<LocalDate, IntervalNote>>,
  profile: CycleProfile,
): Interval[] {
  const raw: Interval[] = [];
  for (let i = 1; i < starts.length; i += 1) {
    const from = starts[i - 1]!.date;
    const to = starts[i]!.date;
    raw.push({ from, to, length: diffDays(to, from), flag: null });
  }

  const inRange = raw.filter((r) => r.length >= MIN_CYCLE_DAYS && r.length <= MAX_CYCLE_DAYS);
  const pad = Math.max(2, Math.round(priorWeight(profile)));
  const sample = [
    ...inRange.slice(-8).map((r) => r.length),
    ...Array.from({ length: pad }, () => profile.cycle.usual),
  ];
  const reference = median(sample);

  for (const interval of raw) {
    const note = notes[interval.to];
    if (interval.length < MIN_CYCLE_DAYS || interval.length > MAX_CYCLE_DAYS) {
      interval.flag = "out-of-range";
    } else if (note === "skipped") {
      interval.flag = "skipped";
    } else if (note === "real") {
      interval.flag = null;
    } else {
      const ratio = interval.length / reference;
      if (ratio >= MISSED_LOG_RATIO) {
        const multiple = Math.round(ratio);
        interval.flag =
          multiple >= 2 && multiple <= 4 && Math.abs(ratio - multiple) <= MISSED_LOG_TOLERANCE
            ? "missed-log"
            : "long-gap";
      } else if (ratio < SHORT_INTERVAL_RATIO && interval.length < SHORT_INTERVAL_DAYS) {
        interval.flag = "short";
      }
    }
  }
  return raw;
}

/** The reference length used for flagging, exposed so the engine can flag a long open cycle. */
export function referenceLength(intervals: readonly Interval[], profile: CycleProfile): number {
  const usable = intervals.filter((i) => i.flag === null).map((i) => i.length);
  const pad = Math.max(2, Math.round(priorWeight(profile)));
  return median([...usable.slice(-8), ...Array.from({ length: pad }, () => profile.cycle.usual)]);
}
