import { PATTERN_MAX_STARTS } from "@period/core/constants/cycle-limits";
import type { CyclePattern } from "@period/core/types/cycle-pattern";
import type { DayEntry } from "@period/core/types/day-entry";
import type { LocalDate } from "@period/core/types/local-date";
import type { MoodLog } from "@period/core/types/mood";
import type { ApplyMode, OwnerLocalPort, RemoteChange } from "@period/data/types/owner-sync";

import {
  parseStoredCycleProfile,
  parseStoredDays,
  parseStoredPattern,
} from "../utils/parse-stored-cycle.ts";
import { parseStoredMoods } from "../utils/parse-stored-moods.ts";
import { parseStoredProfile } from "../utils/parse-stored-profile.ts";
import type { createCycleStore } from "./create-cycle-store.ts";
import type { createMoodStore } from "./create-mood-store.ts";
import type { createProfileStore } from "./create-profile-store.ts";
import type { createPatternStore } from "./pattern-store.ts";

type OwnerLocalDeps = {
  profile: ReturnType<typeof createProfileStore>;
  cycle: ReturnType<typeof createCycleStore>;
  moods: ReturnType<typeof createMoodStore>;
  pattern: ReturnType<typeof createPatternStore>;
  today: () => LocalDate;
  /** Keeps the learned history on the device and tells the predictor to read it again. */
  savePattern: (pattern: CyclePattern) => void;
  clearPattern: () => void;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The days of `list` in one month, and the rest. */
function splitMonth<T extends { date: string }>(list: readonly T[], month: string) {
  return {
    inMonth: list.filter((item) => item.date.startsWith(month)),
    elsewhere: list.filter((item) => !item.date.startsWith(month)),
  };
}

/** What a month holds once the account's entries meet the device's, by `mode`. */
function meet<T extends { date: string }>(
  here: readonly T[],
  remote: readonly T[],
  mode: ApplyMode,
): T[] {
  if (mode === "replace") return [...remote];
  return [...here, ...remote.filter((r) => !here.some((h) => h.date === r.date))];
}

/**
 * The learned history from two devices, joined. A list is written to the account whole, so one device's write would
 * otherwise drop the starts only the other knew. Both lists are kept, the account's version of a start is used where
 * both have it, and the newest starts are kept up to the limit. The predictor settles recent starts again from the
 * days, so a start she corrected is not brought back for long.
 */
function unitePatterns(here: CyclePattern, remote: CyclePattern): CyclePattern {
  const byDate = new Map(here.starts.map((s) => [s.date, s]));
  for (const start of remote.starts) byDate.set(start.date, start);
  const starts = [...byDate.values()]
    .toSorted((a, b) => a.date.localeCompare(b.date))
    .slice(-PATTERN_MAX_STARTS);
  return { version: 1, starts, notes: { ...here.notes, ...remote.notes } };
}

/**
 * The app's stores, seen as the one thing the account sync reads and writes. Everything from the account goes through
 * the same checks as data read from the device, so a damaged document is dropped and never reaches a store.
 */
export function createOwnerLocalPort(deps: OwnerLocalDeps): OwnerLocalPort {
  const { profile, cycle, moods, pattern } = deps;

  function applyMonth(month: string, rawDays: unknown[], rawMoods: unknown[], mode: ApplyMode) {
    const days = cycle.getState().days;
    const dayParts = splitMonth<DayEntry>(days, month);
    const remoteDays = parseStoredDays(rawDays).filter((d) => d.date.startsWith(month));
    const nextDays = [...dayParts.elsewhere, ...meet(dayParts.inMonth, remoteDays, mode)];
    if (
      !same(
        nextDays.toSorted((a, b) => a.date.localeCompare(b.date)),
        days,
      )
    ) {
      cycle.getState().replaceDays(nextDays);
    }

    const logs = moods.getState().logs;
    const moodParts = splitMonth<MoodLog>(logs, month);
    const remoteMoods = parseStoredMoods(rawMoods).filter((m) => m.date.startsWith(month));
    const nextMoods = [...moodParts.elsewhere, ...meet(moodParts.inMonth, remoteMoods, mode)];
    if (
      !same(
        nextMoods.toSorted((a, b) => a.date.localeCompare(b.date)),
        logs,
      )
    ) {
      moods.getState().replaceLogs(nextMoods);
    }
  }

  return {
    snapshot: () => ({
      profile: profile.getState().profile,
      cycleProfile: cycle.getState().profile,
      days: cycle.getState().days,
      moods: moods.getState().logs,
      pattern: pattern.getState().pattern,
    }),
    subscribe: (listener) => {
      const stops = [
        profile.subscribe(listener),
        cycle.subscribe(listener),
        moods.subscribe(listener),
        pattern.subscribe(listener),
      ];
      return () => {
        for (const stop of stops) stop();
      };
    },
    apply: (change: RemoteChange, mode) => {
      switch (change.kind) {
        case "profile": {
          const next = parseStoredProfile(change.stored, deps.today());
          const current = profile.getState().profile;
          if (!next || (mode === "fill" && current) || same(next, current)) return;
          profile.getState().save(next);
          return;
        }
        case "cycle-profile": {
          const next = parseStoredCycleProfile(change.stored);
          const current = cycle.getState().profile;
          if (!next || (mode === "fill" && current) || same(next, current)) return;
          cycle.getState().setProfile(next);
          return;
        }
        case "pattern": {
          const remote = parseStoredPattern(change.stored);
          const current = pattern.getState().pattern;
          if (!remote || (mode === "fill" && current)) return;
          const next = current && mode === "replace" ? unitePatterns(current, remote) : remote;
          if (same(next, current)) return;
          deps.savePattern(next);
          return;
        }
        case "month":
          applyMonth(change.month, change.days, change.moods, mode);
          return;
      }
    },
    clear: () => {
      profile.getState().clear();
      cycle.getState().clearAll();
      moods.getState().clearAll();
      deps.clearPattern();
    },
  };
}
