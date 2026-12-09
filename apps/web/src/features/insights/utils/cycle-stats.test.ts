import { describe, expect, it } from "vitest";

import { cycleLengths, periodLengths, summarise } from "./cycle-stats.ts";

const start = (date: string, periodDays: number | null = null) => ({ date, periodDays });

describe("cycleLengths", () => {
  it("measures from each start to the next, oldest first", () => {
    expect(cycleLengths([start("2026-09-01"), start("2026-09-29"), start("2026-10-28")])).toEqual([
      { start: "2026-09-01", length: 28 },
      { start: "2026-09-29", length: 29 },
    ]);
  });

  it("leaves out a gap too short to be a cycle or too long to be one", () => {
    expect(
      cycleLengths([
        start("2026-01-01"),
        start("2026-01-06"), // 5 days: spotting
        start("2026-02-03"), // 28 days
        start("2026-09-01"), // 210 days: a long gap
      ]),
    ).toEqual([{ start: "2026-01-06", length: 28 }]);
  });

  it("gives nothing for fewer than two starts", () => {
    expect(cycleLengths([])).toEqual([]);
    expect(cycleLengths([start("2026-01-01")])).toEqual([]);
  });
});

describe("periodLengths", () => {
  it("keeps only the periods whose length is known", () => {
    expect(
      periodLengths([start("2026-01-01", 5), start("2026-02-01"), start("2026-03-01", 4)]),
    ).toEqual([5, 4]);
  });
});

describe("summarise", () => {
  it("gives the count, the rounded average and the extremes", () => {
    expect(summarise([28, 30, 27, 33])).toEqual({
      count: 4,
      average: 30,
      shortest: 27,
      longest: 33,
    });
    expect(summarise([28])).toEqual({ count: 1, average: 28, shortest: 28, longest: 28 });
  });

  it("gives nothing for an empty list", () => {
    expect(summarise([])).toBeNull();
  });
});
