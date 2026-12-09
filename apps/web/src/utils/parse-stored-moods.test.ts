import { describe, expect, it } from "vitest";

import { parseStoredMoods } from "./parse-stored-moods.ts";

describe("parseStoredMoods", () => {
  it("reads good logs in date order and keeps their energy and emotion tags", () => {
    expect(
      parseStoredMoods([
        { date: "2026-12-02", score: 5, energy: 4 },
        { date: "2026-12-01", score: 3, emotions: ["irritable", "tired"] },
      ]),
    ).toEqual([
      { date: "2026-12-01", score: 3, emotions: ["irritable", "tired"] },
      { date: "2026-12-02", score: 5, energy: 4 },
    ]);
  });

  it("drops a damaged entry and keeps the rest", () => {
    expect(
      parseStoredMoods([
        null,
        "text",
        { date: "2026-02-30", score: 3 },
        { date: "2026-12-01", score: 9 },
        { date: "2026-12-01", score: 2.5 },
        { date: "2026-12-03", score: 4, energy: 99, emotions: ["bogus", "happy"] },
      ]),
    ).toEqual([{ date: "2026-12-03", score: 4, emotions: ["happy"] }]);
  });

  it("keeps the later entry when a date appears twice", () => {
    expect(
      parseStoredMoods([
        { date: "2026-12-01", score: 2 },
        { date: "2026-12-01", score: 4 },
      ]),
    ).toEqual([{ date: "2026-12-01", score: 4 }]);
  });

  it("gives nothing for anything that is not a list", () => {
    expect(parseStoredMoods(null)).toEqual([]);
    expect(parseStoredMoods({})).toEqual([]);
  });
});
