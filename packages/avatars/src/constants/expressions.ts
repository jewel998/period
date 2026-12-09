import type { EMOTION_TAGS } from "@period/core/constants/mood";
import type { MoodCategory } from "@period/core/types/profile";

import type { Expression } from "../types/expression.ts";

/** One expression for every emotion tag a mood log can carry. */
export const TAG_EXPRESSION: Record<(typeof EMOTION_TAGS)[number], Expression> = {
  calm: { eyes: "open", brows: "relaxed", mouth: "smile", blush: 0.45, extras: [] },
  content: { eyes: "down", brows: "relaxed", mouth: "smile", blush: 0.7, extras: [] },
  happy: { eyes: "sparkle", brows: "raised", mouth: "open", blush: 0.8, extras: [] },
  energetic: {
    eyes: "sparkle",
    brows: "raised",
    mouth: "big",
    blush: 0.8,
    extras: ["sparkles"],
  },
  tired: { eyes: "half", brows: "flat", mouth: "flat", blush: 0.3, extras: ["bags"] },
  sad: { eyes: "teary", brows: "sad", mouth: "frown", blush: 0.4, extras: ["tears"] },
  anxious: { eyes: "wide", brows: "worried", mouth: "wavy", blush: 0.3, extras: ["sweat"] },
  overwhelmed: { eyes: "spiral", brows: "worried", mouth: "wavy", blush: 0.35, extras: [] },
  irritable: { eyes: "grumpy", brows: "angry", mouth: "tilt", blush: 0.35, extras: [] },
  angry: { eyes: "open", brows: "angry", mouth: "grit", blush: 0.9, extras: ["anger"] },
};

/**
 * The expression drawn for each mood category. "Low" covers sad, anxious, tired and overwhelmed, so it
 * is a quiet sad face with no tears or marks, which suits all four.
 */
export const CATEGORY_EXPRESSION: Record<MoodCategory, Expression> = {
  happy: TAG_EXPRESSION.happy,
  calm: TAG_EXPRESSION.calm,
  energetic: TAG_EXPRESSION.energetic,
  low: { eyes: "open", brows: "sad", mouth: "frown", blush: 0.35, extras: [] },
  irritable: TAG_EXPRESSION.irritable,
};
