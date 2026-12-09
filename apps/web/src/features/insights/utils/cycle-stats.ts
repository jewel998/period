import { MAX_CYCLE_DAYS, MIN_CYCLE_DAYS } from "@period/core/constants/cycle-limits";
import type { StartRecord } from "@period/core/types/cycle-pattern";
import type { LocalDate } from "@period/core/types/local-date";
import { diffDays } from "@period/core/utils/date/local-date";

export interface CycleLength {
  /** The first day of the cycle: the day a period started. */
  start: LocalDate;
  /** Days from that start to the next one. */
  length: number;
}

/**
 * The length of each finished cycle, from one logged start to the next, oldest first. A gap that is too short
 * to be a cycle (probably spotting) or too long (a skipped log) is left out rather than drawn as a real cycle,
 * and the same limits the cycle engine uses decide which.
 */
export function cycleLengths(starts: readonly StartRecord[]): CycleLength[] {
  const out: CycleLength[] = [];
  for (let i = 1; i < starts.length; i += 1) {
    const from = starts[i - 1];
    const to = starts[i];
    if (!from || !to) continue;
    const length = diffDays(to.date, from.date);
    if (length >= MIN_CYCLE_DAYS && length <= MAX_CYCLE_DAYS)
      out.push({ start: from.date, length });
  }
  return out;
}

/** The days of bleeding of each logged period whose length is known. */
export function periodLengths(starts: readonly StartRecord[]): number[] {
  return starts.flatMap((s) => (s.periodDays === null ? [] : [s.periodDays]));
}

export interface Summary {
  count: number;
  /** The mean, rounded to a whole day. */
  average: number;
  shortest: number;
  longest: number;
}

/** The average and the extremes of a list of lengths, or `null` for an empty list. */
export function summarise(values: readonly number[]): Summary | null {
  if (values.length === 0) return null;
  const total = values.reduce((sum, v) => sum + v, 0);
  return {
    count: values.length,
    average: Math.round(total / values.length),
    shortest: Math.min(...values),
    longest: Math.max(...values),
  };
}
