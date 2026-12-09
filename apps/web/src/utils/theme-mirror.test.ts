import { describe, expect, it } from "vitest";

import { readThemeMirror, THEME_MIRROR_KEY, writeThemeMirror } from "./theme-mirror.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("the theme mirror", () => {
  it("reads back what it wrote", () => {
    const storage = fakeStorage();
    writeThemeMirror(storage, "2026-12-09", {
      themeId: "ocean",
      reason: "predicted",
      confidence: "high",
    });
    expect(readThemeMirror(storage)).toEqual({
      date: "2026-12-09",
      decision: { themeId: "ocean", reason: "predicted", confidence: "high" },
    });
  });

  it("is empty before anything is written and for damaged data", () => {
    expect(readThemeMirror(fakeStorage())).toBeNull();
    for (const raw of ["{nope", "null", '{"date":"x","decision":{}}', '{"date":"2026-12-09"}']) {
      expect(readThemeMirror(fakeStorage({ [THEME_MIRROR_KEY]: raw }))).toBeNull();
    }
    const unknownReason = '{"date":"2026-12-09","decision":{"themeId":"rose","reason":"mystery"}}';
    expect(readThemeMirror(fakeStorage({ [THEME_MIRROR_KEY]: unknownReason }))).toBeNull();
  });
});
