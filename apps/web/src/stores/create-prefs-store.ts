import type { LocalDate } from "@period/core/types/local-date";
import type { AdaptiveMode } from "@period/core/types/theme";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "system" | "light" | "dark";
export type Units = "metric" | "imperial";
export type TextWeight = "regular" | "heavy";

/** What the person has chosen for how the app looks and reads. */
export type Prefs = {
  mode: ThemeMode;
  /** Base palette id, or `null` for the default. */
  theme: string | null;
  adaptive: AdaptiveMode;
  /** Language id, or `null` to follow the device. */
  lang: string | null;
  units: Units;
  textWeight: TextWeight;
  /** Discreet look: the app is grey, whatever else is chosen. */
  discreet: boolean;
  /** The day she chose "Not today", so mood colours rest until the next day. */
  notToday: LocalDate | null;
  /** The colour she made her own palette from, as `#rrggbb`, or `null`. The palette named `custom` is made from it. */
  customSeed: string | null;
  /** The day the calendar's week starts on, 1 (Monday) to 7 (Sunday), or `null` to follow the language. */
  weekStart: number | null;
  /** Insights show their numbers as a table instead of a chart. Off until she asks for it. */
  insightsTable: boolean;
  /** Friends see the mood she logged today, while she is online. On unless she turns it off. */
  friendsSeeMood: boolean;
  /** Friends see her as offline, whatever she is doing. */
  appearOffline: boolean;
};

export type PrefsState = Prefs & { set: (patch: Partial<Prefs>) => void };

export const DEFAULT_PREFS: Prefs = {
  mode: "system",
  theme: null,
  adaptive: "logged+predicted",
  lang: null,
  units: "metric",
  textWeight: "regular",
  discreet: false,
  notToday: null,
  customSeed: null,
  weekStart: null,
  insightsTable: false,
  friendsSeeMood: true,
  appearOffline: false,
};

/** The key `public/theme-boot.js` reads before first paint, so a saved look never flashes. */
export const PREFS_KEY = "period:theme";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/**
 * The preferences store. It saves the preferences as one flat JSON object under `period:theme`, which is
 * the shape `theme-boot.js` reads (`mode`, `theme`, `lang`), not the usual wrapped form. Storage is passed
 * in so a test can use a plain object. Damaged or blocked storage falls back to the defaults.
 */
export function createPrefsStore(storage: KeyValueStorage) {
  return create<PrefsState>()(
    persist((set) => ({ ...DEFAULT_PREFS, set: (patch) => set(patch) }), {
      name: PREFS_KEY,
      // Version 1 turned colours that follow her mood on by default. Before it, "off" was what everyone got, so a
      // saved "off" from version 0 is moved to the new default once. Anything she chooses after that stays.
      version: 1,
      migrate: (stored, version) => {
        const state = stored as PrefsState;
        return version < 1 && state.adaptive === "off"
          ? { ...state, adaptive: DEFAULT_PREFS.adaptive }
          : state;
      },
      storage: {
        getItem: (name) => {
          try {
            const raw = storage.getItem(name);
            if (!raw) return null;
            const parsed: unknown = JSON.parse(raw);
            if (typeof parsed !== "object" || parsed === null) return null;
            const version = "v" in parsed && typeof parsed.v === "number" ? parsed.v : 0;
            return { state: { ...DEFAULT_PREFS, ...parsed } as PrefsState, version };
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            const {
              mode,
              theme,
              adaptive,
              lang,
              units,
              textWeight,
              discreet,
              notToday,
              customSeed,
              weekStart,
              insightsTable,
              friendsSeeMood,
              appearOffline,
            } = value.state;
            storage.setItem(
              name,
              JSON.stringify({
                mode,
                theme,
                adaptive,
                lang,
                units,
                textWeight,
                discreet,
                notToday,
                customSeed,
                weekStart,
                insightsTable,
                friendsSeeMood,
                appearOffline,
                v: value.version,
              }),
            );
          } catch {
            // Storage can be full or blocked. The preferences still work for this visit.
          }
        },
        removeItem: (name) => {
          try {
            storage.removeItem(name);
          } catch {
            // Nothing to remove.
          }
        },
      },
    }),
  );
}
