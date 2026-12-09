import { LOCALES } from "../constants/locales.ts";
import type { LocaleInfo } from "../types/locale.ts";

export function releasedLocaleIds(): string[] {
  return LOCALES.filter((l) => l.status === "released").map((l) => l.id);
}

export function localeInfo(id: string): LocaleInfo {
  return LOCALES.find((l) => l.id === id) ?? (LOCALES[0] as LocaleInfo);
}
