import { DEFAULT_LOCALE } from "../constants/locales.ts";

/** Old language codes some devices still report. */
const LEGACY: Record<string, string> = { iw: "he", in: "id", tl: "fil", ji: "yi" };

/** Maps one BCP 47 tag to our locale id: the language subtag, except Chinese which uses its script. */
export function toLocaleId(tag: string): string | null {
  try {
    const loc = new Intl.Locale(LEGACY[tag.toLowerCase()] ?? tag);
    if (loc.language === "zh") return `zh-${loc.maximize().script ?? "Hans"}`;
    return loc.language;
  } catch {
    return null;
  }
}

/** First of the user's languages that we ship, otherwise English. */
export function negotiateLocale(requested: readonly string[], released: readonly string[]): string {
  for (const tag of requested) {
    const id = toLocaleId(tag);
    if (id && released.includes(id)) return id;
  }
  return DEFAULT_LOCALE;
}
