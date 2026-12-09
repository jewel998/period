import { describe, expect, it } from "vitest";

import { normalCdf, normalQuantile } from "./normal.ts";
import { convolve, quantile, splitNormalPmf, total, truncateBelow } from "./pmf.ts";
import { median, weightedMedian, weightedSigma } from "./robust.ts";

describe("normal", () => {
  it("matches known values", () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 4);
    expect(normalQuantile(0.975)).toBeCloseTo(1.96, 3);
  });
});

describe("robust statistics", () => {
  it("takes medians", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });

  it("is not moved by one outlier", () => {
    expect(median([28, 28, 29, 27, 62])).toBe(28);
    expect(weightedSigma([28, 28, 29, 27, 62], [1, 1, 1, 1, 1])).toBeLessThan(3);
  });

  it("lets heavier weights pull the median", () => {
    expect(weightedMedian([20, 30], [1, 5])).toBe(30);
  });
});

describe("split-normal pmf", () => {
  it("sums to one, has the requested median, and leans right when asked", () => {
    const pmf = splitNormalPmf(28, 2, 3, 10, 180);
    expect(total(pmf)).toBeCloseTo(1, 9);
    expect(quantile(pmf, 0.5)).toBe(28);
    expect(quantile(pmf, 0.95) - 28).toBeGreaterThan(28 - quantile(pmf, 0.05));
  });

  it("truncation renormalises and reports what was kept", () => {
    const pmf = splitNormalPmf(28, 2, 2, 10, 180);
    const { pmf: cut, kept } = truncateBelow(pmf, 28);
    expect(kept).toBeGreaterThan(0.5);
    expect(kept).toBeLessThan(0.7);
    expect(total(cut)).toBeCloseTo(1, 9);
    expect(quantile(cut, 0.001)).toBeGreaterThanOrEqual(28);
  });

  it("adds independent cycle lengths by convolution", () => {
    const one = splitNormalPmf(28, 2, 2, 10, 80);
    const two = convolve(one, one);
    expect(total(two)).toBeCloseTo(1, 9);
    expect(quantile(two, 0.5)).toBeGreaterThanOrEqual(55);
    expect(quantile(two, 0.5)).toBeLessThanOrEqual(57);
  });
});
