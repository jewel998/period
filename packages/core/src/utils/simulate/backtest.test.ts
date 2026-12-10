import { describe, expect, it } from "vitest";

import { backtest, backtestAhead } from "./backtest.ts";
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

describe("backtest of periods up to six months ahead", () => {
  it("keeps the ranges honest for every period, not only the next", () => {
    for (const name of ["very regular", "typical", "short cycle"]) {
      for (const row of backtestAhead(byName(name), { seeds: 20 })) {
        // The middle 90% should hold the true start about nine times in ten. A typical person's next period itself
        // reaches about 84% (docs/PREDICTION.md), so the floor is a little under that.
        expect(row.coveragePossible, `${name}, ${row.ahead} ahead`).toBeGreaterThan(0.76);
        expect(row.coverageLikely, `${name}, ${row.ahead} ahead`).toBeGreaterThan(0.4);
        expect(row.coverageLikely, `${name}, ${row.ahead} ahead`).toBeLessThan(0.8);
      }
    }
  });

  it("falls short for variable people, as it does for their next period, and not by more than that", () => {
    // A known weakness, stated in docs/PREDICTION.md. This holds the line so it does not get worse unnoticed.
    for (const row of backtestAhead(byName("variable"), { seeds: 20 })) {
      expect(row.coveragePossible, `variable, ${row.ahead} ahead`).toBeGreaterThan(0.6);
    }
  });

  it("widens the ranges with every period ahead, and the error grows with them", () => {
    const rows = backtestAhead(byName("very regular"), { seeds: 20 });
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i]!.possibleWidth).toBeGreaterThan(rows[i - 1]!.possibleWidth);
      expect(rows[i]!.likelyWidth).toBeGreaterThan(rows[i - 1]!.likelyWidth);
      expect(rows[i]!.mae).toBeGreaterThan(rows[i - 1]!.mae);
    }
  });
});
