import { MOOD_CATEGORIES } from "../../constants/avatars.ts";
import {
  MOOD_HIGH_CONFIDENCE_CYCLES,
  MOOD_HIGH_CONFIDENCE_SHARE,
  MOOD_MEDIUM_CONFIDENCE_SHARE,
  MOOD_MIN_EVIDENCE_CYCLES,
  MOOD_MIN_EVIDENCE_ENTRIES,
} from "../../constants/mood.ts";
import type { Confidence } from "../../types/forecast.ts";
import type { MoodPhase, MoodProfile, PredictedMood } from "../../types/mood.ts";
import type { MoodCategory } from "../../types/profile.ts";

/** The category with the largest share. Ties keep `MOOD_CATEGORIES`' order, first wins. */
function leadingCategory(share: Record<MoodCategory, number>): {
  category: MoodCategory;
  share: number;
} {
  let category: MoodCategory = MOOD_CATEGORIES[0];
  for (const candidate of MOOD_CATEGORIES) {
    if (share[candidate] > share[category]) category = candidate;
  }
  return { category, share: share[category] };
}

/**
 * Today's predicted mood, from what `buildMoodProfile` learned for `phaseToday`. `null` when the
 * bucket does not meet the evidence rule: at least `MOOD_MIN_EVIDENCE_CYCLES` different cycles
 * and `MOOD_MIN_EVIDENCE_ENTRIES` entries. `cycleDay` is not part of the decision, only of the
 * transparency evidence returned alongside it. LLD section 11.
 */
export function predictMood(
  profile: MoodProfile,
  phaseToday: MoodPhase,
  cycleDay: number,
): PredictedMood | null {
  const bucket = profile[phaseToday];
  if (bucket.cycles < MOOD_MIN_EVIDENCE_CYCLES || bucket.entries < MOOD_MIN_EVIDENCE_ENTRIES) {
    return null;
  }

  const leading = leadingCategory(bucket.share);
  const confidence: Confidence =
    bucket.cycles >= MOOD_HIGH_CONFIDENCE_CYCLES && leading.share >= MOOD_HIGH_CONFIDENCE_SHARE
      ? "high"
      : leading.share >= MOOD_MEDIUM_CONFIDENCE_SHARE
        ? "medium"
        : "low";

  return {
    category: leading.category,
    confidence,
    reasons: [
      { code: "evidence", params: { cycles: bucket.cycles, entries: bucket.entries, cycleDay } },
    ],
  };
}
