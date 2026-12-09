import type { LocaleInfo } from "../types/locale.ts";

export const DEFAULT_LOCALE = "en";

/** Source of truth for what the picker offers. Add a language here once its catalogue is reviewed. */
export const LOCALES: readonly LocaleInfo[] = [
  { id: "en", nativeName: "English", dir: "ltr", script: "latin", status: "released" },
];
