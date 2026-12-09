import { describe, expect, it } from "vitest";

import { negotiateLocale, toLocaleId } from "./negotiate.ts";

describe("toLocaleId", () => {
  it.each([
    ["pt-BR", "pt"],
    ["pt-PT", "pt"],
    ["es-MX", "es"],
    ["fr-CA", "fr"],
    ["en-GB", "en"],
    ["zh", "zh-Hans"],
    ["zh-CN", "zh-Hans"],
    ["zh-SG", "zh-Hans"],
    ["zh-TW", "zh-Hant"],
    ["zh-HK", "zh-Hant"],
    ["zh-MO", "zh-Hant"],
    ["zh-Hant-TW", "zh-Hant"],
    ["zh-Hans-CN", "zh-Hans"],
    ["iw", "he"],
    ["in", "id"],
    ["tl", "fil"],
  ])("%s -> %s", (tag, expected) => {
    expect(toLocaleId(tag)).toBe(expected);
  });

  it("returns null for an invalid tag", () => {
    expect(toLocaleId("not a locale!")).toBeNull();
  });
});

describe("negotiateLocale", () => {
  const released = ["en", "ja", "zh-Hant"];

  it("picks the first supported language of the user's list", () => {
    expect(negotiateLocale(["de-DE", "ja-JP", "en-US"], released)).toBe("ja");
  });

  it("maps Taiwan Chinese to Traditional", () => {
    expect(negotiateLocale(["zh-TW"], released)).toBe("zh-Hant");
  });

  it("falls back to English when nothing matches", () => {
    expect(negotiateLocale(["de-DE", "ko-KR"], released)).toBe("en");
  });

  it("falls back to English for an empty list", () => {
    expect(negotiateLocale([], released)).toBe("en");
  });
});
