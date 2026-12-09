import type { EMOTION_TAGS, MOOD_PHASES } from "../constants/mood.ts";
import type { Confidence } from "./forecast.ts";
import type { LocalDate } from "./local-date.ts";
import type { MoodCategory } from "./profile.ts";

export type EmotionTag = (typeof EMOTION_TAGS)[number];
export type MoodPhase = (typeof MOOD_PHASES)[number];

/**
 * A raw logged day's mood, before `categorizeMood` reduces it to one of the five categories.
 * `emotions` and `energy` are optional detail a richer mood log may add on top of the score.
 */
export interface MoodLog {
  date: LocalDate;
  /** 1 (low) to 5 (high). */
  score: number;
  emotions?: readonly EmotionTag[];
  /** 1 (low) to 5 (high). */
  energy?: number;
  /** When she last changed this log, in milliseconds on her device's clock. The later change wins between devices. */
  updatedAt?: number;
}

/** What `buildMoodProfile` learned for one phase bucket. */
export interface PhaseMoodStats {
  /** Recency-weighted share of each category logged in this phase. Sums to 1 when `entries > 0`. */
  share: Record<MoodCategory, number>;
  /** Distinct cycles that contributed at least one entry, for the evidence rule. */
  cycles: number;
  /** Raw (unweighted) entries counted, for the evidence rule. */
  entries: number;
}

/**
 * Everything the mood predictor learned, one bucket per phase. The same profile feeds the
 * "mood by cycle phase" insight, so the insight and the predictor can never disagree.
 */
export type MoodProfile = Record<MoodPhase, PhaseMoodStats>;

export type MoodReasonCode = "evidence";

export interface MoodReason {
  code: MoodReasonCode;
  params: { cycles: number; entries: number; cycleDay: number };
}

/**
 * `predictMood`'s result. Never shown to friends (that rule lives in the friends code). The app
 * never puts it into words either, only a theme colour.
 */
export interface PredictedMood {
  category: MoodCategory;
  confidence: Confidence;
  reasons: MoodReason[];
}
