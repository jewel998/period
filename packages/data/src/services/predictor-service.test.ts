import type { CyclePattern } from "@period/core/types/cycle-pattern";
import type { DayEntry } from "@period/core/types/day-entry";
import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { addDays } from "@period/core/utils/date/local-date";
import { describe, expect, it, vi } from "vitest";

import type { ClockPort, PatternsPort } from "../types/predictor-ports.ts";
import { createPredictorService } from "./predictor-service.ts";

function fakePatterns(initial: CyclePattern | null = null) {
  let stored = initial;
  const saves: CyclePattern[] = [];
  const port: PatternsPort = {
    load: async () => stored,
    save: async (p) => {
      saves.push(p);
      stored = p;
    },
  };
  return {
    port,
    saves,
    get stored() {
      return stored;
    },
  };
}

const clockAt = (date: string): ClockPort => ({ today: () => date });

/** Bleeding days (flow "medium") for periods starting on each given date. */
function periods(starts: string[], length = 4): DayEntry[] {
  return starts.flatMap((s) =>
    Array.from({ length }, (_, i) => ({ date: addDays(s, i), flow: "medium" as const })),
  );
}

describe("predictor service", () => {
  const profile = defaultProfile();

  it("has nothing to say before any period is known", async () => {
    const service = createPredictorService({
      patterns: fakePatterns().port,
      clock: clockAt("2026-12-08"),
    });
    await service.load();
    expect(service.forecast(profile).status).toBe("no-data");
  });

  it("learns period starts from cached days and forecasts the next one", async () => {
    const patterns = fakePatterns();
    const service = createPredictorService({
      patterns: patterns.port,
      clock: clockAt("2026-11-20"),
    });
    await service.load();
    await service.observe(periods(["2026-10-12", "2026-11-09"]), profile);
    const forecast = service.forecast(profile);
    expect(forecast.lastStart).toBe("2026-11-09");
    expect(forecast.nextStarts[0]!.median).toBe("2026-12-07");
    expect(patterns.saves).toHaveLength(1);
  });

  it("keeps history older than the window when only the window's days are cached", async () => {
    const old = {
      version: 1 as const,
      notes: {},
      starts: [
        { date: "2026-07-20", periodDays: 5 },
        { date: "2026-08-17", periodDays: 5 },
        { date: "2026-09-14", periodDays: 5 },
      ],
    };
    const patterns = fakePatterns(old);
    const service = createPredictorService({
      patterns: patterns.port,
      clock: clockAt("2026-12-08"),
    });
    await service.load();
    await service.observe(periods(["2026-10-12", "2026-11-09"]), profile);
    expect(patterns.stored!.starts.map((s) => s.date)).toEqual([
      "2026-07-20",
      "2026-08-17",
      "2026-09-14",
      "2026-10-12",
      "2026-11-09",
    ]);
  });

  it("applies a correction inside the window and ignores a day outside it", async () => {
    const patterns = fakePatterns();
    const service = createPredictorService({
      patterns: patterns.port,
      clock: clockAt("2026-12-08"),
    });
    await service.load();
    await service.observe(periods(["2026-10-12", "2026-11-09"]), profile);
    const corrected: DayEntry[] = [
      ...periods(["2026-10-12"]),
      { date: "2026-11-09", flow: "medium", startOverride: "not-start" },
      { date: "2026-11-11", flow: "medium", startOverride: "start" },
    ];
    await service.observe(corrected, profile);
    expect(patterns.stored!.starts.map((s) => s.date)).toEqual(["2026-10-12", "2026-11-11"]);
  });

  it("does not write when nothing changed", async () => {
    const patterns = fakePatterns();
    const service = createPredictorService({
      patterns: patterns.port,
      clock: clockAt("2026-12-08"),
    });
    await service.load();
    await service.observe(periods(["2026-11-09"]), profile);
    await service.observe(periods(["2026-11-09"]), profile);
    expect(patterns.saves).toHaveLength(1);
  });

  it("stores her answer about a missed period and stops asking", async () => {
    const patterns = fakePatterns();
    const service = createPredictorService({
      patterns: patterns.port,
      clock: clockAt("2027-01-05"),
    });
    await service.load();
    await service.observe(
      periods(["2026-10-12", "2026-11-09", "2026-12-07", "2027-01-04"]),
      profile,
    );
    // Skip one period in the log to make a long interval.
    await service.rebuild(
      periods(["2026-08-17", "2026-09-14", "2026-11-09", "2026-12-07"]),
      profile,
    );
    const before = service.forecast(profile);
    expect(before.prompts.map((p) => p.kind)).toContain("missed-log");
    await service.answer("2026-11-09", "skipped");
    const after = service.forecast(profile);
    expect(after.prompts.map((p) => p.kind)).not.toContain("missed-log");
    await service.answer("2026-11-09", null);
    expect(service.forecast(profile).prompts.map((p) => p.kind)).toContain("missed-log");
  });

  it("memoises the forecast and recomputes when the day, history or profile changes", async () => {
    let today = "2026-12-08";
    const service = createPredictorService({
      patterns: fakePatterns().port,
      clock: { today: () => today },
    });
    await service.load();
    await service.observe(periods(["2026-10-12", "2026-11-09"]), profile);
    const first = service.forecast(profile);
    expect(service.forecast(profile)).toBe(first);
    expect(service.forecast({ ...profile, learning: "profile-only" })).not.toBe(first);
    today = "2026-12-09";
    expect(service.forecast(profile)).not.toBe(first);
  });

  it("serialises overlapping writes so none is lost", async () => {
    const patterns = fakePatterns();
    const slowSave = vi.fn<(p: CyclePattern) => Promise<void>>(async (p) => {
      await new Promise((r) => setTimeout(r, 5));
      await patterns.port.save(p);
    });
    const service = createPredictorService({
      patterns: { load: patterns.port.load, save: slowSave },
      clock: clockAt("2026-12-08"),
    });
    await service.load();
    await Promise.all([
      service.answer("2026-10-12", "real"),
      service.answer("2026-11-09", "skipped"),
      service.observe(periods(["2026-11-09"]), profile),
    ]);
    expect(patterns.stored!.notes).toEqual({ "2026-10-12": "real", "2026-11-09": "skipped" });
    expect(patterns.stored!.starts.map((s) => s.date)).toEqual(["2026-11-09"]);
  });

  it("keeps working in memory when a save fails, and recovers on the next write", async () => {
    let fail = true;
    const store = fakePatterns();
    const service = createPredictorService({
      patterns: {
        load: store.port.load,
        save: async (p) => {
          if (fail) throw new Error("offline rejected");
          await store.port.save(p);
        },
      },
      clock: clockAt("2026-12-08"),
    });
    await service.load();
    await expect(service.observe(periods(["2026-11-09"]), profile)).rejects.toThrow(
      "offline rejected",
    );
    expect(service.forecast(profile).lastStart).toBe("2026-11-09");
    fail = false;
    await service.answer("2026-11-09", "real");
    expect(store.stored!.starts.map((s) => s.date)).toEqual(["2026-11-09"]);
  });

  it("tells subscribers when the history changes", async () => {
    const service = createPredictorService({
      patterns: fakePatterns().port,
      clock: clockAt("2026-12-08"),
    });
    const listener = vi.fn<() => void>();
    const off = service.subscribe(listener);
    await service.load();
    await service.observe(periods(["2026-11-09"]), profile);
    expect(listener).toHaveBeenCalledTimes(2);
    off();
    await service.answer("2026-11-09", "real");
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
