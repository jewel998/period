import {
  DEFAULT_CYCLE,
  DEFAULT_PERIOD,
  PRIOR_CYCLES,
  RANGE_IN_SIGMAS,
} from "../../constants/cycle-limits.ts";
import type { CycleProfile, LengthRange } from "../../types/cycle-profile.ts";

/** Profile for someone who has not said anything: population figures, low trust. */
export function defaultProfile(): CycleProfile {
  return {
    cycle: { ...DEFAULT_CYCLE },
    period: { ...DEFAULT_PERIOD },
    regularity: "unknown",
    lutealDays: null,
    bleedGapTolerance: 2,
    mode: "normal",
    learning: "auto",
  };
}

/** Spread implied by a stated shortest-to-longest range. */
export function rangeSigma(range: LengthRange, floor: number): number {
  return Math.max(floor, (range.longest - range.shortest) / RANGE_IN_SIGMAS);
}

/** How many cycles the profile is worth against her history. */
export function priorWeight(profile: CycleProfile): number {
  return PRIOR_CYCLES[profile.regularity] ?? 1;
}
