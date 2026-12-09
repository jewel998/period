import type { StartRecord } from "@period/core/types/cycle-pattern";
import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { predictNext } from "@period/core/utils/cycle/predict-next";
import { describe, expect, it } from "vitest";

import { cycleStrip } from "./cycle-strip.ts";

const starts: StartRecord[] = [
  { date: "2026-09-10", periodDays: 5 },
  { date: "2026-10-08", periodDays: 5 },
  { date: "2026-11-05", periodDays: 5 },
];
const forecastOn = (today: string, list = starts) =>
  predictNext({ starts: list, notes: {}, profile: defaultProfile(), today });

describe("cycleStrip", () => {
  it("places the period, the fertile days and today on the cycle", () => {
    const strip = cycleStrip(forecastOn("2026-11-12"));
    expect(strip).not.toBeNull();
    expect(strip?.today).toBe(8);
    expect(strip?.period).toEqual({ from: 1, to: 5 });
    expect(strip?.total).toBeGreaterThanOrEqual(27);
    const fertile = strip?.fertile;
    expect(fertile).not.toBeNull();
    // Fertile days come after the period and before the strip ends.
    expect(fertile?.from).toBeGreaterThan(5);
    expect(fertile?.to).toBeLessThanOrEqual(strip?.total ?? 0);
    expect(fertile?.from).toBeLessThanOrEqual(fertile?.to ?? 0);
  });

  it("keeps today on the strip when the cycle has run longer than usual", () => {
    const strip = cycleStrip(forecastOn("2026-12-20"));
    expect(strip?.today).toBeLessThanOrEqual(strip?.total ?? 0);
  });

  it("is null when there is nothing to place", () => {
    expect(cycleStrip(forecastOn("2026-11-12", []))).toBeNull();
  });
});
