import { describe, expect, it } from "vitest";

import { firstWeekday } from "./first-weekday.ts";

describe("firstWeekday", () => {
  it("returns a day from Monday (1) to Sunday (7), and Monday for a tag it cannot read", () => {
    for (const language of ["en", "en-US", "en-GB", "hi", "ar", "de"]) {
      const day = firstWeekday(language);
      expect(day).toBeGreaterThanOrEqual(1);
      expect(day).toBeLessThanOrEqual(7);
    }
    expect(firstWeekday("not a language tag!!")).toBe(1);
  });
});
