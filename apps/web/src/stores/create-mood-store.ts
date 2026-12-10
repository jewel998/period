import type { LocalDate } from "@period/core/types/local-date";
import type { MoodLog } from "@period/core/types/mood";
import type { MoodCategory } from "@period/core/types/profile";
import { create } from "zustand";

import { moodLogForCategory } from "../utils/mood-log-for-category.ts";
import { parseStoredMoods } from "../utils/parse-stored-moods.ts";

export const MOODS_KEY = "period:moods";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type MoodState = {
  /** One log per day, oldest first. */
  logs: readonly MoodLog[];
  /** Saves the mood face she picked for a day, replacing that day's log. */
  logMood: (date: LocalDate, category: MoodCategory) => void;
  /** Adds moods from outside. A day that already has one is left as it is. It says how many were added. */
  addMissingLogs: (entries: readonly MoodLog[]) => number;
  /** Takes back a day's mood. */
  clearMood: (date: LocalDate) => void;
  /** Takes the whole list of logs at once, for example from the account. */
  replaceLogs: (logs: readonly MoodLog[]) => void;
  /** Forgets every mood log. */
  clearAll: () => void;
};

function read(storage: KeyValueStorage): unknown {
  try {
    const raw = storage.getItem(MOODS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(storage: KeyValueStorage, logs: readonly MoodLog[]) {
  try {
    storage.setItem(MOODS_KEY, JSON.stringify(logs));
  } catch {
    // Storage can be full or blocked. The moods still work for this visit.
  }
}

/**
 * The mood logs, kept on this device. It is the one place they are read and written, so saving them to
 * Firestore later means changing this store and no screen. Storage is passed in so tests can use a plain object.
 */
export function createMoodStore(storage: KeyValueStorage, now?: () => number) {
  return create<MoodState>()((set, get) => ({
    logs: parseStoredMoods(read(storage)),
    logMood: (date, category) => {
      const logs = [
        ...get().logs.filter((l) => l.date !== date),
        now
          ? { ...moodLogForCategory(date, category), updatedAt: now() }
          : moodLogForCategory(date, category),
      ].toSorted((a, b) => a.date.localeCompare(b.date));
      write(storage, logs);
      set({ logs });
    },
    addMissingLogs: (entries) => {
      const have = new Set(get().logs.map((l) => l.date));
      const added = new Map<string, MoodLog>();
      for (const entry of entries) {
        if (have.has(entry.date) || added.has(entry.date)) continue;
        added.set(entry.date, now ? { ...entry, updatedAt: now() } : entry);
      }
      if (added.size === 0) return 0;
      const logs = [...get().logs, ...added.values()].toSorted((a, b) =>
        a.date.localeCompare(b.date),
      );
      write(storage, logs);
      set({ logs });
      return added.size;
    },
    clearMood: (date) => {
      const logs = get().logs.filter((l) => l.date !== date);
      write(storage, logs);
      set({ logs });
    },
    replaceLogs: (list) => {
      const logs = list.toSorted((a, b) => a.date.localeCompare(b.date));
      write(storage, logs);
      set({ logs });
    },
    clearAll: () => {
      try {
        storage.removeItem(MOODS_KEY);
      } catch {
        // Nothing to remove.
      }
      set({ logs: [] });
    },
  }));
}
