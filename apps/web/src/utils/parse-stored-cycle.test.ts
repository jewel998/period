import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { describe, expect, it } from "vitest";

import {
  parseStoredCycleProfile,
  parseStoredDays,
  parseStoredPattern,
} from "./parse-stored-cycle.ts";

describe("parseStoredCycleProfile", () => {
  it("returns a valid profile and drops one that breaks the rules or is not an object", () => {
    expect(parseStoredCycleProfile(defaultProfile())).toEqual(defaultProfile());
    expect(
      parseStoredCycleProfile({
        ...defaultProfile(),
        cycle: { shortest: 40, usual: 28, longest: 38 },
      }),
    ).toBeNull();
    expect(parseStoredCycleProfile({ ...defaultProfile(), mode: "wild" })).toBeNull();
    expect(parseStoredCycleProfile(null)).toBeNull();
    expect(parseStoredCycleProfile({ cycle: 1, period: 2 })).toBeNull();
  });
});

describe("parseStoredDays", () => {
  it("keeps good days, trims unknown fields and drops damaged entries one by one", () => {
    const parsed = parseStoredDays([
      { date: "2026-12-01", flow: "heavy", extra: 1 },
      { date: "2026-12-02", flow: "gushing" },
      { date: "not a date" },
      { date: "2026-12-03", startOverride: "start" },
      "text",
      null,
    ]);
    expect(parsed).toEqual([
      { date: "2026-12-01", flow: "heavy" },
      { date: "2026-12-02" },
      { date: "2026-12-03", startOverride: "start" },
    ]);
    expect(parseStoredDays("nope")).toEqual([]);
  });
});

describe("parseStoredPattern", () => {
  it("reads the learned history and drops damaged parts", () => {
    expect(
      parseStoredPattern({
        version: 1,
        starts: [{ date: "2026-11-01", periodDays: 5 }, { date: "x" }, { date: "2026-12-01" }],
        notes: { "2026-12-01": "skipped", "2026-12-02": "maybe", bad: "real" },
      }),
    ).toEqual({
      version: 1,
      starts: [
        { date: "2026-11-01", periodDays: 5 },
        { date: "2026-12-01", periodDays: null },
      ],
      notes: { "2026-12-01": "skipped" },
    });
  });

  it("is null for another version or shape", () => {
    expect(parseStoredPattern({ version: 2, starts: [], notes: {} })).toBeNull();
    expect(parseStoredPattern([])).toBeNull();
    expect(parseStoredPattern({ version: 1, starts: {}, notes: {} })).toBeNull();
  });
});
