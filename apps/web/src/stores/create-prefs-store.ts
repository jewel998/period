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
};

export type PrefsState = Prefs & { set: (patch: Partial<Prefs>) => void };

export const DEFAULT_PREFS: Prefs = {
  mode: "system",
  theme: null,
  adaptive: "off",
  lang: null,
  units: "metric",
  textWeight: "regular",
  discreet: false,
  notToday: null,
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
      storage: {
        getItem: (name) => {
          try {
            const raw = storage.getItem(name);
            if (!raw) return null;
            const parsed: unknown = JSON.parse(raw);
            if (typeof parsed !== "object" || parsed === null) return null;
            return { state: { ...DEFAULT_PREFS, ...parsed } as PrefsState, version: 0 };
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            const { mode, theme, adaptive, lang, units, textWeight, discreet, notToday } =
              value.state;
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
