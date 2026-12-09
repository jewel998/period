import { describe, expect, it } from "vitest";

import { cacheWindow, cachedMonths, isInsideWindow } from "./cache-window.ts";
import { addDays } from "./local-date.ts";

describe("cache window", () => {
  it("runs 60 days either side of today", () => {
    expect(cacheWindow("2026-12-08")).toEqual({ from: "2026-10-09", to: "2027-02-06" });
  });

  it("includes both edges and nothing beyond", () => {
    const today = "2026-12-08";
    expect(isInsideWindow("2026-10-09", today)).toBe(true);
    expect(isInsideWindow("2026-10-08", today)).toBe(false);
    expect(isInsideWindow("2027-02-06", today)).toBe(true);
    expect(isInsideWindow("2027-02-07", today)).toBe(false);
  });

  it("names the months that touch the window, across a year boundary", () => {
    expect(cachedMonths("2026-12-08")).toEqual([
      "2026-10",
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
    ]);
  });

  it("never needs more than 5 month documents, on any day of the year", () => {
    let most = 0;
    for (let i = 0; i < 800; i += 1) {
      most = Math.max(most, cachedMonths(addDays("2024-01-01", i)).length);
    }
    expect(most).toBeLessThanOrEqual(5);
  });
});
