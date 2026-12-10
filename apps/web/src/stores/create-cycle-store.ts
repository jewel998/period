import type { CycleProfile } from "@period/core/types/cycle-profile";
import type { DayEntry } from "@period/core/types/day-entry";
import type { LocalDate } from "@period/core/types/local-date";
import { planPeriodDays } from "@period/core/utils/cycle/plan-period-days";
import { create } from "zustand";

import { parseStoredCycleProfile, parseStoredDays } from "../utils/parse-stored-cycle.ts";

export const CYCLE_PROFILE_KEY = "period:cycle-profile";
export const DAYS_KEY = "period:days";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type CycleState = {
  /** `null` until the person has been through cycle setup. */
  profile: CycleProfile | null;
  /** Logged days, newest last. One entry per date. */
  days: readonly DayEntry[];
  setProfile: (profile: CycleProfile) => void;
  /** Adds a logged day, or replaces the one for that date. */
  logDay: (entry: DayEntry) => void;
  /**
   * Logs a day of flow and completes the period around it: the days back to where it started (`startedDaysAgo`), and
   * the days between it and nearby logged days. Days already logged are left alone. See `planPeriodDays`.
   */
  logPeriodDay: (entry: DayEntry, startedDaysAgo?: number) => void;
  /**
   * Adds days from outside, such as another app's file. A date that already has a log is left exactly as it is, so an
   * import never changes what she wrote herself. It says how many days were added.
   */
  addMissingDays: (entries: readonly DayEntry[]) => number;
  /** Removes whatever was logged for a date. */
  removeDay: (date: LocalDate) => void;
  /** Takes the whole list of logged days at once, for example from the account. */
  replaceDays: (days: readonly DayEntry[]) => void;
  /** Forgets the cycle profile and every logged day. */
  clearAll: () => void;
};

function readJson(storage: KeyValueStorage, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(storage: KeyValueStorage, key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked. The data still works for this visit.
  }
}

/**
 * The cycle profile and the logged days, kept on this device. It is the one place they are read and
 * written, so saving them to Firestore later means changing this store and no screen. Damaged data is
 * dropped. Storage is passed in so tests can use a plain object.
 */
export function createCycleStore(storage: KeyValueStorage, now?: () => number) {
  /** The day as she changed it, with the time of the change when the store has a clock. */
  const stamped = (entry: DayEntry): DayEntry => (now ? { ...entry, updatedAt: now() } : entry);
  return create<CycleState>()((set, get) => ({
    profile: parseStoredCycleProfile(readJson(storage, CYCLE_PROFILE_KEY)),
    days: parseStoredDays(readJson(storage, DAYS_KEY)).toSorted((a, b) =>
      a.date.localeCompare(b.date),
    ),
    setProfile: (profile) => {
      write(storage, CYCLE_PROFILE_KEY, profile);
      set({ profile });
    },
    logDay: (entry) => {
      const days = [...get().days.filter((d) => d.date !== entry.date), stamped(entry)].toSorted(
        (a, b) => a.date.localeCompare(b.date),
      );
      write(storage, DAYS_KEY, days);
      set({ days });
    },
    logPeriodDay: (entry, startedDaysAgo = 0) => {
      const byDate = new Map(get().days.map((d) => [d.date, d]));
      for (const planned of planPeriodDays(get().days, entry, startedDaysAgo)) {
        byDate.set(planned.date, stamped(planned));
      }
      const days = [...byDate.values()].toSorted((a, b) => a.date.localeCompare(b.date));
      write(storage, DAYS_KEY, days);
      set({ days });
    },
    addMissingDays: (entries) => {
      const have = new Set(get().days.map((d) => d.date));
      const added = new Map<LocalDate, DayEntry>();
      for (const entry of entries) {
        if (!have.has(entry.date) && !added.has(entry.date)) added.set(entry.date, stamped(entry));
      }
      if (added.size === 0) return 0;
      const days = [...get().days, ...added.values()].toSorted((a, b) =>
        a.date.localeCompare(b.date),
      );
      write(storage, DAYS_KEY, days);
      set({ days });
      return added.size;
    },
    removeDay: (date) => {
      const days = get().days.filter((d) => d.date !== date);
      write(storage, DAYS_KEY, days);
      set({ days });
    },
    replaceDays: (list) => {
      const days = list.toSorted((a, b) => a.date.localeCompare(b.date));
      write(storage, DAYS_KEY, days);
      set({ days });
    },
    clearAll: () => {
      try {
        storage.removeItem(CYCLE_PROFILE_KEY);
        storage.removeItem(DAYS_KEY);
      } catch {
        // Nothing to remove.
      }
      set({ profile: null, days: [] });
    },
  }));
}
