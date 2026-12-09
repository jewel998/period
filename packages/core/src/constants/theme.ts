import type { MoodCategory } from "../types/profile.ts";

/** The discreet-mode palette. Fixed: never configurable, never in anyone's `moodMap`. */
export const MONO_THEME_ID = "mono";

/** The palette she makes from a colour of her own. It is not in `packages/tokens/themes`: its colours are worked out when it is used. */
export const CUSTOM_THEME_ID = "custom";

/** The palette the app wears until she picks another. It is the colour of the base theme styles. */
export const DEFAULT_THEME_ID = "lavender";

/**
 * The palette each mood puts on the app when colours follow her mood: sunshine for happy, sea for calm, fresh
 * green for energetic, soft violet for low and rose for irritable. Each is a palette that exists in
 * `packages/tokens/themes`, and none is the discreet one.
 */
export const DEFAULT_MOOD_THEMES: Record<MoodCategory, string> = {
  happy: "sunset",
  calm: "ocean",
  energetic: "forest",
  low: "lavender",
  irritable: "rose",
};
