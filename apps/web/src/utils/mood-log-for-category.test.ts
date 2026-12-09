import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import { categorizeMood } from "@period/core/utils/mood/categorize-mood";
import { describe, expect, it } from "vitest";

import { moodLogForCategory } from "./mood-log-for-category.ts";

describe("moodLogForCategory", () => {
  it("is read back as the same category by the mood predictor's own rules", () => {
    for (const category of MOOD_CATEGORIES) {
      const log = moodLogForCategory("2026-12-09", category);
      expect(log.date).toBe("2026-12-09");
      expect([category, categorizeMood(log)]).toEqual([category, category]);
    }
  });
});
