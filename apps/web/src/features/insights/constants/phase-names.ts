import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { MoodPhase } from "@period/core/types/mood";
import type { MoodCategory } from "@period/core/types/profile";

/** The five parts of a cycle that moods are grouped by. */
export const PHASE_NAMES: Record<MoodPhase, MessageDescriptor> = {
  menstrual: msg`Period`,
  follicular: msg`After your period`,
  fertile: msg`Fertile days`,
  "early-luteal": msg`Early before your next period`,
  "late-luteal": msg`Just before your next period`,
};

/**
 * Fill for each mood in a chart: soft, friendly colours that suit the mood they name (sunshine, mint, peach,
 * dusty blue, rose). The legend, the written shares and the table name every mood, so colour is never the
 * only cue. They are the same in light and dark, as the pastels read well on both.
 */
export const MOOD_FILLS: Record<MoodCategory, string> = {
  happy: "bg-[#ffd97a]",
  calm: "bg-[#9fd8c8]",
  energetic: "bg-[#ffab91]",
  low: "bg-[#a9b7d9]",
  irritable: "bg-[#f4a3bc]",
};
