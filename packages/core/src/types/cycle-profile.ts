export type Regularity = "regular" | "varies" | "very-irregular" | "unknown";
export type CycleMode = "normal" | "pregnant" | "hormonal-contraception" | "perimenopause";
export type LearningMode = "auto" | "profile-only";

export interface LengthRange {
  shortest: number;
  usual: number;
  longest: number;
}

/** What the person tells the app about her own body. Stored in `settings/cycle`. */
export interface CycleProfile {
  cycle: LengthRange;
  period: LengthRange;
  regularity: Regularity;
  /** Days from ovulation to the next period. `null` means "use the population default". */
  lutealDays: number | null;
  /** Days without bleeding that still belong to the same period. */
  bleedGapTolerance: number;
  mode: CycleMode;
  learning: LearningMode;
}
