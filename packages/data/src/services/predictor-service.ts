import { PATTERN_MAX_STARTS } from "@period/core/constants/cycle-limits";
import type { CyclePattern, IntervalNote } from "@period/core/types/cycle-pattern";
import type { CycleProfile } from "@period/core/types/cycle-profile";
import type { DayEntry } from "@period/core/types/day-entry";
import type { Forecast } from "@period/core/types/forecast";
import type { LocalDate } from "@period/core/types/local-date";
import { detectPeriodStarts } from "@period/core/utils/cycle/detect-period-starts";
import { mergeStarts } from "@period/core/utils/cycle/merge-starts";
import { predictNext } from "@period/core/utils/cycle/predict-next";
import { cacheWindow } from "@period/core/utils/date/cache-window";

import type { ClockPort, PatternsPort } from "../types/predictor-ports.ts";

const EMPTY: CyclePattern = { version: 1, starts: [], notes: {} };

export interface PredictorService {
  /** Read the stored history. Call once after sign-in. Safe offline: it comes from the cache. */
  load(): Promise<void>;
  /**
   * Take the days now in the device cache (the 60 days either side of today) and fold them into
   * the learned history. Older history is kept as it was. Call after each flush of edits.
   */
  observe(days: readonly DayEntry[], profile: CycleProfile): Promise<void>;
  /** Recompute everything from the full day history. Online only: the caller has read every month. */
  rebuild(days: readonly DayEntry[], profile: CycleProfile): Promise<void>;
  /** Store her answer to "did you miss a period?", or remove it with `null`. */
  answer(at: LocalDate, note: IntervalNote | null): Promise<void>;
  /** The forecast for today. Synchronous and memoised, so it is cheap to call from a render. */
  forecast(profile: CycleProfile): Forecast;
  /** Called after the history or the day changes, so a hook can read a new forecast. */
  subscribe(listener: () => void): () => void;
}

/**
 * Application layer: keeps the learned history in step with what she logs and hands the pure
 * engine in `core` exactly what it needs. It owns no maths. It does own ordering: writes are
 * serialised so two quick edits cannot overwrite each other.
 */
export function createPredictorService(deps: {
  patterns: PatternsPort;
  clock: ClockPort;
}): PredictorService {
  let pattern: CyclePattern = EMPTY;
  let revision = 0;
  let queue: Promise<void> = Promise.resolve();
  let memo: { key: string; value: Forecast } | null = null;
  const listeners = new Set<() => void>();

  const notify = () => {
    for (const listener of listeners) listener();
  };

  const commit = async (next: CyclePattern): Promise<void> => {
    if (JSON.stringify(next) === JSON.stringify(pattern)) return;
    // Memory first: the history is recomputable, so a failed save loses nothing the next edit
    // cannot rebuild, and the screen should not wait on the network.
    pattern = next;
    revision += 1;
    notify();
    await deps.patterns.save(next);
  };

  /** Run `task` after every earlier one has finished, whether it succeeded or not. */
  const enqueue = (task: () => Promise<void>): Promise<void> => {
    const run = queue.then(task, task);
    queue = run.catch(() => undefined);
    return run;
  };

  return {
    load: () =>
      enqueue(async () => {
        const stored = await deps.patterns.load();
        pattern = stored ?? EMPTY;
        revision += 1;
        notify();
      }),

    observe: (days, profile) =>
      enqueue(async () => {
        const today = deps.clock.today();
        const derived = detectPeriodStarts(days, profile, today);
        const starts = mergeStarts(pattern.starts, derived, cacheWindow(today).from);
        await commit({ ...pattern, starts });
      }),

    rebuild: (days, profile) =>
      enqueue(async () => {
        const today = deps.clock.today();
        const derived = detectPeriodStarts(days, profile, today);
        await commit({ ...pattern, starts: derived.slice(-PATTERN_MAX_STARTS) });
      }),

    answer: (at, note) =>
      enqueue(async () => {
        const notes = { ...pattern.notes };
        if (note === null) delete notes[at];
        else notes[at] = note;
        await commit({ ...pattern, notes });
      }),

    forecast: (profile) => {
      const today = deps.clock.today();
      const key = `${today}|${revision}|${JSON.stringify(profile)}`;
      if (memo?.key === key) return memo.value;
      const value = predictNext({ starts: pattern.starts, notes: pattern.notes, profile, today });
      memo = { key, value };
      return value;
    },

    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
