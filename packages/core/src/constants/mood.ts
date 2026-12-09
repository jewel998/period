import type { MoodCategory } from "../types/profile.ts";

/** The five cycle-phase buckets the mood predictor groups past logs by. LLD section 11. */
export const MOOD_PHASES = [
  "menstrual",
  "follicular",
  "fertile",
  "early-luteal",
  "late-luteal",
] as const;

/** Emotion tags a mood log may carry. */
export const EMOTION_TAGS = [
  "irritable",
  "angry",
  "sad",
  "anxious",
  "tired",
  "overwhelmed",
  "energetic",
  "happy",
  "content",
  "calm",
] as const;

/** Which category each tag resolves to. */
export const TAG_CATEGORY: Record<(typeof EMOTION_TAGS)[number], MoodCategory> = {
  irritable: "irritable",
  angry: "irritable",
  sad: "low",
  anxious: "low",
  tired: "low",
  overwhelmed: "low",
  energetic: "energetic",
  happy: "happy",
  content: "happy",
  calm: "calm",
};

/** When several tags are logged on the same day, the category earliest here wins. */
export const TAG_CATEGORY_PRIORITY: readonly MoodCategory[] = [
  "irritable",
  "low",
  "energetic",
  "happy",
  "calm",
];

// --- Score fallback, used only when no tag is logged. Score and energy are 1 (low) to 5 (high). -
export const LOW_SCORE_MAX = 2;
export const CALM_SCORE = 3;
export const HAPPY_SCORE_MIN = 4;
export const ENERGETIC_SCORE = 5;
/** A top score only reads as energetic with energy at least this high too. */
export const ENERGETIC_MIN_ENERGY = 4;

// --- The mood predictor's phase buckets ---------------------------------------------------------
/**
 * Days immediately before the next start that always read as "late luteal", whatever ovulation is
 * estimated at. The same five-day count as the premenstrual window shown to friends, but this is
 * its own constant: that window is forecast-based and lives in `phase-on.ts`, this one is used for
 * both the historical (actual-start) and the forecast-based phase lookup here.
 */
export const LATE_LUTEAL_DAYS = 5;

// --- Evidence and confidence, from LLD section 11 -----------------------------------------------
export const MOOD_RECENCY_HALF_LIFE_CYCLES = 3;
export const MOOD_MIN_EVIDENCE_CYCLES = 3;
export const MOOD_MIN_EVIDENCE_ENTRIES = 8;
export const MOOD_HIGH_CONFIDENCE_CYCLES = 6;
export const MOOD_HIGH_CONFIDENCE_SHARE = 0.6;
export const MOOD_MEDIUM_CONFIDENCE_SHARE = 0.45;
