import {
  HISTORY_CYCLES,
  MIN_CYCLE_SIGMA,
  MIN_PERIOD_SIGMA,
  PERIMENOPAUSE_SIGMA_FACTOR,
  PERIOD_PRIOR_CYCLES,
  REGULAR_SIGMA,
  RECENCY_DECAY,
  VARIABLE_SIGMA,
} from "../../constants/cycle-limits.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { RegularityTier } from "../../types/forecast.ts";
import { weightedMedian, weightedSigma } from "../stats/robust.ts";
import type { Interval } from "./classify-intervals.ts";
import { priorWeight, rangeSigma } from "./default-profile.ts";

export interface Estimate {
  /** Centre (median) in days. */
  centre: number;
  /** Spread (standard deviation) in days, after blending, before widening for parameter doubt. */
  sigma: number;
  /** Usable observations that went in. */
  count: number;
}

export interface CycleEstimate extends Estimate {
  tier: RegularityTier;
}

function recencyWeights(count: number): number[] {
  return Array.from({ length: count }, (_, i) => RECENCY_DECAY ** (count - 1 - i));
}

/**
 * Blend what she told us (a prior worth `n0` cycles) with what the app saw: a recency-weighted
 * median and a MAD-based spread of her last valid values. Few cycles lean on the profile.
 */
function blend(
  values: readonly number[],
  priorCentre: number,
  priorSigma: number,
  n0: number,
  sigmaFloor: number,
): Estimate {
  const recent = values.slice(-HISTORY_CYCLES);
  const n = recent.length;
  if (n === 0) return { centre: priorCentre, sigma: priorSigma, count: 0 };
  const weights = recencyWeights(n);
  const m = weightedMedian(recent, weights);
  const s = Math.max(sigmaFloor, weightedSigma(recent, weights));
  // The profile is a statement from the past, so it fades as her own cycles arrive.
  const prior = n0 * RECENCY_DECAY ** n;
  const centre = (prior * priorCentre + n * m) / (prior + n);
  const variance = (prior * priorSigma ** 2 + n * s ** 2) / (prior + n);
  return { centre, sigma: Math.sqrt(variance), count: n };
}

export function tierOf(sigma: number, profile: Pick<CycleProfile, "mode">): RegularityTier {
  const scale = profile.mode === "perimenopause" ? PERIMENOPAUSE_SIGMA_FACTOR : 1;
  if (sigma <= REGULAR_SIGMA * scale) return "regular";
  if (sigma <= VARIABLE_SIGMA * scale) return "variable";
  return "irregular";
}

export function estimateCycle(
  intervals: readonly Interval[],
  profile: CycleProfile,
): CycleEstimate {
  const priorSigma = rangeSigma(profile.cycle, MIN_CYCLE_SIGMA);
  const usable =
    profile.learning === "profile-only"
      ? []
      : intervals.filter((i) => i.flag === null).map((i) => i.length);
  const base = blend(
    usable,
    profile.cycle.usual,
    priorSigma,
    priorWeight(profile),
    MIN_CYCLE_SIGMA,
  );
  const sigma =
    profile.mode === "perimenopause" ? base.sigma * PERIMENOPAUSE_SIGMA_FACTOR : base.sigma;
  return { ...base, sigma, tier: tierOf(sigma, profile) };
}

export function estimatePeriod(starts: readonly StartRecord[], profile: CycleProfile): Estimate {
  const priorSigma = rangeSigma(profile.period, MIN_PERIOD_SIGMA);
  const lengths =
    profile.learning === "profile-only"
      ? []
      : starts.flatMap((s) => (s.periodDays === null ? [] : [s.periodDays]));
  return blend(lengths, profile.period.usual, priorSigma, PERIOD_PRIOR_CYCLES, MIN_PERIOD_SIGMA);
}
