import { describe, expect, it } from "vitest";

import { backtest } from "./backtest.ts";
import { PERSONAS, simulateCycles } from "./persona.ts";

const byName = (name: string) => PERSONAS.find((p) => p.name === name)!;

describe("simulated people", () => {
  it("are reproducible from a seed", () => {
    const a = simulateCycles(byName("typical"), 10, 42);
    const b = simulateCycles(byName("typical"), 10, 42);
    expect(a).toEqual(b);
  });
});

/**
 * These check the machinery against a generator that is not the model's own family. They do not
 * show that the app is accurate for real people. See docs/PREDICTION.md, "What this does not prove".
 */
describe("backtest against simulated people", () => {
  it("covers true next starts at about the stated rates for a typical person", () => {
    const r = backtest(byName("typical"), { seeds: 25 });
    expect(r.coverageStartPossible).toBeGreaterThan(0.82);
    expect(r.coverageLikely).toBeGreaterThan(0.45);
    expect(r.coverageLikely).toBeLessThan(0.75);
  });

  it("is far better than a mean of the last 3 when 10% of periods go unlogged", () => {
    const r = backtest(byName("typical, forgets 10%"), { seeds: 25 });
    expect(r.maeModel).toBeLessThan(r.maeMeanLast3 * 0.7);
    expect(r.maeModel).toBeLessThan(r.maeMedianLast6);
  });

  it("learns a short and a long cycle the profile-only guess gets wrong", () => {
    for (const name of ["short cycle", "long cycle"]) {
      const r = backtest(byName(name), { seeds: 25 });
      expect(r.maeModel).toBeLessThan(r.maeProfileOnly * 0.6);
    }
  });

  it("shows fertile windows that contain the true ovulation most of the time for regular people", () => {
    const r = backtest(byName("very regular"), { seeds: 25 });
    expect(r.shown).toBeGreaterThan(0.9);
    expect(r.ovulationCoverage).toBeGreaterThan(0.9);
    expect(r.fertileRecall).toBeGreaterThan(0.9);
  });

  it("shows a fertile window far less often for irregular people", () => {
    const regular = backtest(byName("typical"), { seeds: 25 });
    const irregular = backtest(byName("irregular"), { seeds: 25 });
    expect(irregular.shown).toBeLessThan(regular.shown * 0.6);
  });
});
