import type { MoodCategory } from "@period/core/types/profile";
import type { ThemeDecision } from "@period/core/types/theme";

/** Today's palette decision, with what a screen needs to explain it. */
export interface ThemeView {
  decision: ThemeDecision;
  /** The mood she logged today, if any. */
  loggedToday: MoodCategory | null;
  /** How many earlier cycles a predicted colour rests on, when it is predicted. */
  evidenceCycles: number | null;
}
