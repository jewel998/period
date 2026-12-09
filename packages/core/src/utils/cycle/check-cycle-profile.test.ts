import { describe, expect, it } from "vitest";

import type { CycleProfile } from "../../types/cycle-profile.ts";
import { checkCycleProfile } from "./check-cycle-profile.ts";
import { defaultProfile } from "./default-profile.ts";
import { setRangeValue } from "./set-range-value.ts";

const base = defaultProfile();
const withChange = (patch: Partial<CycleProfile>): CycleProfile => ({ ...base, ...patch });

describe("checkCycleProfile", () => {
  it("accepts the defaults and the extremes the rules allow", () => {
    expect(checkCycleProfile(base)).toEqual([]);
    expect(
      checkCycleProfile(
        withChange({
          cycle: { shortest: 15, usual: 15, longest: 120 },
          period: { shortest: 1, usual: 1, longest: 14 },
          lutealDays: 18,
          bleedGapTolerance: 4,
        }),
      ),
    ).toEqual([]);
  });

  it("refuses ranges that are out of order or outside the limits", () => {
    expect(
      checkCycleProfile(withChange({ cycle: { shortest: 30, usual: 28, longest: 38 } })),
    ).toEqual(["cycle-range"]);
    expect(
      checkCycleProfile(withChange({ cycle: { shortest: 14, usual: 28, longest: 38 } })),
    ).toEqual(["cycle-range"]);
    expect(
      checkCycleProfile(withChange({ cycle: { shortest: 24, usual: 28, longest: 121 } })),
    ).toEqual(["cycle-range"]);
    expect(
      checkCycleProfile(withChange({ period: { shortest: 0, usual: 5, longest: 8 } })),
    ).toEqual(["period-range"]);
    expect(
      checkCycleProfile(withChange({ period: { shortest: 3, usual: 5, longest: 15 } })),
    ).toEqual(["period-range"]);
    expect(
      checkCycleProfile(withChange({ cycle: { shortest: 24.5, usual: 28, longest: 38 } })),
    ).toEqual(["cycle-range"]);
  });

  it("checks the luteal days, the gap tolerance and the choices", () => {
    expect(checkCycleProfile(withChange({ lutealDays: 9 }))).toEqual(["luteal-days"]);
    expect(checkCycleProfile(withChange({ lutealDays: 19 }))).toEqual(["luteal-days"]);
    expect(checkCycleProfile(withChange({ bleedGapTolerance: 5 }))).toEqual(["gap-tolerance"]);
    expect(checkCycleProfile(withChange({ bleedGapTolerance: -1 }))).toEqual(["gap-tolerance"]);
    expect(
      checkCycleProfile({
        ...base,
        regularity: "wild" as never,
        mode: "x" as never,
        learning: "y" as never,
      }),
    ).toEqual(["regularity", "mode", "learning"]);
  });

  it("reports every problem at once", () => {
    const bad = withChange({
      cycle: { shortest: 1, usual: 1, longest: 1 },
      period: { shortest: 0, usual: 0, longest: 0 },
      bleedGapTolerance: 9,
    });
    expect(checkCycleProfile(bad)).toEqual(["cycle-range", "period-range", "gap-tolerance"]);
  });
});

describe("setRangeValue", () => {
  const range = { shortest: 24, usual: 28, longest: 38 };

  it("changes the one number when the order still holds", () => {
    expect(setRangeValue(range, "usual", 30, 15, 120)).toEqual({
      shortest: 24,
      usual: 30,
      longest: 38,
    });
  });

  it("pushes the others up when a number rises past them", () => {
    expect(setRangeValue(range, "shortest", 40, 15, 120)).toEqual({
      shortest: 40,
      usual: 40,
      longest: 40,
    });
    expect(setRangeValue(range, "usual", 45, 15, 120)).toEqual({
      shortest: 24,
      usual: 45,
      longest: 45,
    });
  });

  it("pulls the others down when a number falls past them", () => {
    expect(setRangeValue(range, "longest", 20, 15, 120)).toEqual({
      shortest: 20,
      usual: 20,
      longest: 20,
    });
    expect(setRangeValue(range, "usual", 20, 15, 120)).toEqual({
      shortest: 20,
      usual: 20,
      longest: 38,
    });
  });

  it("stays inside the limits, and every result is a valid profile range", () => {
    expect(setRangeValue(range, "shortest", 1, 15, 120).shortest).toBe(15);
    expect(setRangeValue(range, "longest", 999, 15, 120).longest).toBe(120);
    for (const key of ["shortest", "usual", "longest"] as const) {
      for (let value = 10; value <= 130; value += 7) {
        const next = setRangeValue(range, key, value, 15, 120);
        expect(checkCycleProfile({ ...base, cycle: next })).toEqual([]);
      }
    }
  });
});
