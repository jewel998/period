/**
 * The day a week starts on in a language: 1 is Monday and 7 is Sunday. Browsers expose this as
 * `getWeekInfo()` (newer) or `weekInfo` (older), and neither is in every TypeScript library, so it is read
 * without a cast. Where the browser does not say, the week starts on Monday, as in most of the world.
 */
export function firstWeekday(language: string): number {
  try {
    const locale = new Intl.Locale(language);
    const method: unknown = Reflect.get(locale, "getWeekInfo");
    const info: unknown =
      typeof method === "function"
        ? Reflect.apply(method, locale, [])
        : Reflect.get(locale, "weekInfo");
    if (typeof info === "object" && info !== null && "firstDay" in info) {
      const day = info.firstDay;
      if (typeof day === "number" && day >= 1 && day <= 7) return day;
    }
  } catch {
    // An unknown language tag: use the default below.
  }
  return 1;
}
