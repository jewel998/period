import { MAD_TO_SIGMA } from "../../constants/cycle-limits.ts";

/** Weighted median: the smallest value whose cumulative weight reaches half the total. */
export function weightedMedian(values: readonly number[], weights: readonly number[]): number {
  if (values.length === 0) throw new RangeError("weightedMedian of nothing");
  const pairs = values.map((v, i) => ({ v, w: weights[i] ?? 1 })).toSorted((a, b) => a.v - b.v);
  const total = pairs.reduce((s, p) => s + p.w, 0);
  let acc = 0;
  for (let i = 0; i < pairs.length; i += 1) {
    const pair = pairs[i]!;
    acc += pair.w;
    if (acc >= total / 2) {
      // Exactly half: average with the next value, as an unweighted median would.
      if (acc === total / 2 && pairs[i + 1]) return (pair.v + pairs[i + 1]!.v) / 2;
      return pair.v;
    }
  }
  return pairs[pairs.length - 1]!.v;
}

/** Weighted median absolute deviation, scaled to estimate a standard deviation. */
export function weightedSigma(values: readonly number[], weights: readonly number[]): number {
  const centre = weightedMedian(values, weights);
  const deviations = values.map((v) => Math.abs(v - centre));
  return MAD_TO_SIGMA * weightedMedian(deviations, weights);
}

/** Plain median. */
export function median(values: readonly number[]): number {
  return weightedMedian(
    values,
    values.map(() => 1),
  );
}
