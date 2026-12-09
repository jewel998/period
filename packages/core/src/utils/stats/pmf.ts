import { normalCdf, normalQuantile } from "./normal.ts";

/** A probability mass function over consecutive integers: `p[i]` is the mass at `offset + i`. */
export interface Pmf {
  offset: number;
  p: number[];
}

export function total(pmf: Pmf): number {
  let s = 0;
  for (const v of pmf.p) s += v;
  return s;
}

export function normalize(pmf: Pmf): Pmf {
  const t = total(pmf);
  if (t <= 0) return pmf;
  return { offset: pmf.offset, p: pmf.p.map((v) => v / t) };
}

/** CDF of a two-piece normal: standard deviation `left` below the mode and `right` above it. */
function splitNormalCdf(x: number, mode: number, left: number, right: number): number {
  const sum = left + right;
  if (x < mode) return ((2 * left) / sum) * normalCdf((x - mode) / left);
  return left / sum + ((2 * right) / sum) * (normalCdf((x - mode) / right) - 0.5);
}

/** Median of a two-piece normal, used to put its *median* (not its mode) on a chosen value. */
export function splitNormalMedianOffset(left: number, right: number): number {
  if (right <= left) return 0;
  const target = 0.5 + (right - left) / (4 * right);
  return right * normalQuantile(target);
}

/**
 * Discretised two-piece normal on [min, max] whose median sits at `median`. A larger `right` than
 * `left` gives the long right tail seen in cycle lengths.
 */
export function splitNormalPmf(
  median: number,
  left: number,
  right: number,
  min: number,
  max: number,
): Pmf {
  const mode = median - splitNormalMedianOffset(left, right);
  const p: number[] = [];
  for (let v = min; v <= max; v += 1) {
    p.push(splitNormalCdf(v + 0.5, mode, left, right) - splitNormalCdf(v - 0.5, mode, left, right));
  }
  return normalize({ offset: min, p });
}

/** Weighted sum of two pmfs on the same support. */
export function mix(a: Pmf, wa: number, b: Pmf, wb: number): Pmf {
  return normalize({ offset: a.offset, p: a.p.map((v, i) => wa * v + wb * (b.p[i] ?? 0)) });
}

/** Keep only values at or above `minValue`, then renormalise. Returns the mass that was kept. */
export function truncateBelow(pmf: Pmf, minValue: number): { pmf: Pmf; kept: number } {
  const cut = Math.max(0, minValue - pmf.offset);
  const p = pmf.p.map((v, i) => (i < cut ? 0 : v));
  const kept = total({ offset: pmf.offset, p });
  return { pmf: kept > 0 ? normalize({ offset: pmf.offset, p }) : pmf, kept };
}

export function convolve(a: Pmf, b: Pmf): Pmf {
  const p = Array.from({ length: a.p.length + b.p.length - 1 }, () => 0);
  for (let i = 0; i < a.p.length; i += 1) {
    const ai = a.p[i]!;
    if (ai === 0) continue;
    for (let j = 0; j < b.p.length; j += 1) p[i + j] = p[i + j]! + ai * b.p[j]!;
  }
  return { offset: a.offset + b.offset, p };
}

/** Distribution of `value - k`. */
export function shift(pmf: Pmf, by: number): Pmf {
  return { offset: pmf.offset + by, p: pmf.p };
}

/** Smallest value whose cumulative mass reaches `q`. */
export function quantile(pmf: Pmf, q: number): number {
  let acc = 0;
  for (let i = 0; i < pmf.p.length; i += 1) {
    acc += pmf.p[i]!;
    if (acc >= q - 1e-12) return pmf.offset + i;
  }
  return pmf.offset + pmf.p.length - 1;
}

export function massAt(pmf: Pmf, value: number): number {
  return pmf.p[value - pmf.offset] ?? 0;
}

/** Mass in the inclusive range [from, to]. */
export function massBetween(pmf: Pmf, from: number, to: number): number {
  let s = 0;
  for (
    let v = Math.max(from, pmf.offset);
    v <= Math.min(to, pmf.offset + pmf.p.length - 1);
    v += 1
  ) {
    s += pmf.p[v - pmf.offset]!;
  }
  return s;
}
