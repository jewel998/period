import { LUTEAL_RANGE, SETUP_LIMITS } from "../../constants/cycle-limits.ts";
import type {
  CycleMode,
  CycleProfile,
  LearningMode,
  LengthRange,
  Regularity,
} from "../../types/cycle-profile.ts";

export type CycleProfileProblem =
  | "cycle-range"
  | "period-range"
  | "luteal-days"
  | "gap-tolerance"
  | "regularity"
  | "mode"
  | "learning";

const REGULARITIES: readonly Regularity[] = ["regular", "varies", "very-irregular", "unknown"];
const MODES: readonly CycleMode[] = [
  "normal",
  "pregnant",
  "hormonal-contraception",
  "perimenopause",
];
const LEARNING: readonly LearningMode[] = ["auto", "profile-only"];

const isInt = (value: unknown): value is number => Number.isInteger(value);

function rangeIsValid(range: LengthRange, min: number, max: number): boolean {
  const { shortest, usual, longest } = range;
  return (
    isInt(shortest) &&
    isInt(usual) &&
    isInt(longest) &&
    shortest >= min &&
    longest <= max &&
    shortest <= usual &&
    usual <= longest
  );
}

/** Everything wrong with a cycle profile, so a form can mark every field at once. Empty means valid. */
export function checkCycleProfile(profile: CycleProfile): CycleProfileProblem[] {
  const problems: CycleProfileProblem[] = [];
  if (!rangeIsValid(profile.cycle, SETUP_LIMITS.cycle.min, SETUP_LIMITS.cycle.max)) {
    problems.push("cycle-range");
  }
  if (!rangeIsValid(profile.period, SETUP_LIMITS.period.min, SETUP_LIMITS.period.max)) {
    problems.push("period-range");
  }
  if (
    profile.lutealDays !== null &&
    !(
      isInt(profile.lutealDays) &&
      profile.lutealDays >= LUTEAL_RANGE.min &&
      profile.lutealDays <= LUTEAL_RANGE.max
    )
  ) {
    problems.push("luteal-days");
  }
  const gap = profile.bleedGapTolerance;
  if (!(
    isInt(gap) &&
    gap >= SETUP_LIMITS.bleedGapTolerance.min &&
    gap <= SETUP_LIMITS.bleedGapTolerance.max
  )) {
    problems.push("gap-tolerance");
  }
  if (!REGULARITIES.includes(profile.regularity)) problems.push("regularity");
  if (!MODES.includes(profile.mode)) problems.push("mode");
  if (!LEARNING.includes(profile.learning)) problems.push("learning");
  return problems;
}
