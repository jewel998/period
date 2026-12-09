import { describe, expect, it } from "vitest";

import type { DayEntry, Flow } from "../../types/day-entry.ts";
import { addDays } from "../date/local-date.ts";
import { detectPeriodStarts } from "./detect-period-starts.ts";

const profile = { bleedGapTolerance: 2 };

function days(first: string, flows: (Flow | null)[]): DayEntry[] {
  return flows.flatMap((flow, i) => (flow ? [{ date: addDays(first, i), flow }] : []));
}

describe("detectPeriodStarts", () => {
  it("finds the start and length of each period", () => {
    const log = [
      ...days("2024-01-01", ["heavy", "medium", "medium", "light", "light"]),
      ...days("2024-01-29", ["medium", "heavy", "light"]),
    ];
    expect(detectPeriodStarts(log, profile, "2024-03-01")).toEqual([
      { date: "2024-01-01", periodDays: 5 },
      { date: "2024-01-29", periodDays: 3 },
    ]);
  });

  it("handles periods from 1 to 14 days long", () => {
    for (let length = 1; length <= 14; length += 1) {
      const log = days(
        "2024-01-01",
        Array.from({ length }, (): Flow => "medium"),
      );
      const [start] = detectPeriodStarts(log, profile, "2024-06-01");
      expect(start).toEqual({ date: "2024-01-01", periodDays: length });
    }
  });

  it("bridges a gap up to the tolerance and splits beyond it", () => {
    const bridged = days("2024-01-01", ["heavy", null, null, "light"]);
    expect(detectPeriodStarts(bridged, profile, "2024-06-01")).toHaveLength(1);
    const split = days("2024-01-01", ["heavy", null, null, null, "light"]);
    expect(detectPeriodStarts(split, profile, "2024-06-01")).toHaveLength(2);
    expect(detectPeriodStarts(split, { bleedGapTolerance: 3 }, "2024-06-01")).toHaveLength(1);
  });

  it("does not treat spotting on its own as a period", () => {
    expect(
      detectPeriodStarts(days("2024-01-01", ["spotting", "spotting"]), profile, "2024-06-01"),
    ).toEqual([]);
  });

  it("counts spotting that leads into a period as part of it, so the period starts with the spotting", () => {
    const log = days("2024-01-01", ["spotting", "spotting", "heavy", "medium", "light"]);
    expect(detectPeriodStarts(log, profile, "2024-06-01")).toEqual([
      { date: "2024-01-01", periodDays: 5 },
    ]);
  });

  it("counts spotting as the period tails off", () => {
    const log = days("2024-01-01", ["heavy", "medium", "light", "spotting", "spotting"]);
    expect(detectPeriodStarts(log, profile, "2024-06-01")).toEqual([
      { date: "2024-01-01", periodDays: 5 },
    ]);
  });

  it("leaves out spotting that is too far from any bleeding to belong to the period", () => {
    const log = [...days("2024-01-01", ["heavy", "medium"]), ...days("2024-01-12", ["spotting"])];
    expect(detectPeriodStarts(log, profile, "2024-06-01")).toEqual([
      { date: "2024-01-01", periodDays: 2 },
    ]);
  });

  it("leaves the length open while the period is ongoing", () => {
    const log = days("2024-01-01", ["heavy", "medium", "medium"]);
    expect(detectPeriodStarts(log, profile, "2024-01-03")[0]?.periodDays).toBeNull();
    expect(detectPeriodStarts(log, profile, "2024-01-20")[0]?.periodDays).toBe(3);
  });

  it("applies the person's own corrections", () => {
    const log: DayEntry[] = [
      ...days("2024-01-01", ["heavy", "medium"]),
      { date: "2024-01-20", startOverride: "start" },
      { date: "2024-01-01", flow: "heavy", startOverride: "not-start" },
      { date: "2024-01-02", flow: "medium" },
    ];
    const starts = detectPeriodStarts(log, profile, "2024-06-01").map((s) => s.date);
    expect(starts).toEqual(["2024-01-20"]);
  });

  it("ignores a start marked inside a period that began earlier, so there is no one-day cycle", () => {
    const log: DayEntry[] = [
      ...days("2024-01-01", ["heavy", "medium", "medium"]),
      { date: "2024-01-02", flow: "medium", startOverride: "start" },
    ];
    expect(detectPeriodStarts(log, profile, "2024-06-01")).toEqual([
      { date: "2024-01-01", periodDays: 3 },
    ]);
  });

  it("ignores a start marked the day after another, or closer than the shortest cycle", () => {
    const log: DayEntry[] = [
      { date: "2024-01-01", flow: "heavy" },
      { date: "2024-01-02", startOverride: "start" },
      { date: "2024-01-08", startOverride: "start" },
    ];
    expect(detectPeriodStarts(log, profile, "2024-06-01").map((s) => s.date)).toEqual([
      "2024-01-01",
    ]);
  });

  it("keeps a start she marked when it is a real cycle away, with or without flow logged", () => {
    const log: DayEntry[] = [
      ...days("2024-01-01", ["heavy", "medium"]),
      { date: "2024-01-29", startOverride: "start" },
    ];
    expect(detectPeriodStarts(log, profile, "2024-06-01").map((s) => s.date)).toEqual([
      "2024-01-01",
      "2024-01-29",
    ]);
  });
});
