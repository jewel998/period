import {
  CALM_SCORE,
  ENERGETIC_MIN_ENERGY,
  ENERGETIC_SCORE,
  HAPPY_SCORE_MIN,
  LOW_SCORE_MAX,
  TAG_CATEGORY,
  TAG_CATEGORY_PRIORITY,
} from "../../constants/mood.ts";
import type { MoodLog } from "../../types/mood.ts";
import type { MoodCategory } from "../../types/profile.ts";

function categoryFromScore(log: Pick<MoodLog, "score" | "energy">): MoodCategory {
  if (log.score <= LOW_SCORE_MAX) return "low";
  if (log.score === CALM_SCORE) return "calm";
  if (log.score >= ENERGETIC_SCORE && (log.energy ?? 0) >= ENERGETIC_MIN_ENERGY) return "energetic";
  // Score 4, or 5 without enough energy, both read as happy.
  if (log.score >= HAPPY_SCORE_MIN) return "happy";
  // The table covers every score from 1 to 5. This is reached only outside that range.
  return "low";
}

/**
 * One of the five mood categories for a logged day. Emotion tags win over the score, in a fixed
 * priority, so a day tagged both "happy" and "tired" reads as low. With no tags, the score (and,
 * at the top of it, energy) decides. LLD section 11, "Mood categories".
 */
export function categorizeMood(log: MoodLog): MoodCategory {
  const tagged = new Set((log.emotions ?? []).map((tag) => TAG_CATEGORY[tag]));
  for (const category of TAG_CATEGORY_PRIORITY) {
    if (tagged.has(category)) return category;
  }
  return categoryFromScore(log);
}
