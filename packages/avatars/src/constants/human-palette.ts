import type { HumanTraits } from "@period/core/types/profile";

/** The colours one skin tone is drawn in. Shading is a second flat tone, never a gradient or blur. */
export interface SkinColors {
  base: string;
  /** A deeper tone for the side of the face, the neck under the chin and the eyelid. */
  shade: string;
  /** Cheeks. */
  blush: string;
  lips: string;
}

/**
 * Ten tones from porcelain to deep brown. Light tones run pink, the middle tones run golden or olive
 * and the deep tones run warm brown, so the same ten cover East Asian, South Asian, Black, White,
 * Latino and Middle Eastern skin.
 */
export const SKIN: Record<HumanTraits["skin"], SkinColors> = {
  "tone-1": { base: "#fbe4d6", shade: "#efc6b3", blush: "#f2a1a0", lips: "#d9807f" },
  "tone-2": { base: "#f6d5bf", shade: "#e6b79c", blush: "#ee9890", lips: "#cc7673" },
  "tone-3": { base: "#f0c8a2", shade: "#dcab82", blush: "#e68e7c", lips: "#c2695f" },
  "tone-4": { base: "#e6b78a", shade: "#cf986b", blush: "#d97f67", lips: "#b4604f" },
  "tone-5": { base: "#d8a073", shade: "#bd8456", blush: "#c86d58", lips: "#a05547" },
  "tone-6": { base: "#c5885a", shade: "#a96c3f", blush: "#b45f4a", lips: "#8e4a3d" },
  "tone-7": { base: "#a86f45", shade: "#8d5630", blush: "#9b4f3d", lips: "#76392f" },
  "tone-8": { base: "#8a5535", shade: "#70411f", blush: "#85392f", lips: "#612f2b" },
  "tone-9": { base: "#6a3f29", shade: "#52301b", blush: "#6d312d", lips: "#4d2626" },
  "tone-10": { base: "#4a2b1e", shade: "#391f14", blush: "#552a27", lips: "#3b1d1d" },
};

/** The base colour of each tone, for swatches. */
export const SKIN_HEX = Object.fromEntries(
  (Object.keys(SKIN) as HumanTraits["skin"][]).map((id) => [id, SKIN[id].base]),
) as Record<HumanTraits["skin"], string>;

export const HAIR_HEX: Record<HumanTraits["hairColor"], string> = {
  black: "#1d1818",
  "dark-brown": "#3b2a24",
  brown: "#6b4a2b",
  auburn: "#8a3b1f",
  red: "#b8431f",
  blonde: "#e0b95a",
  grey: "#b8b8bc",
  blue: "#3a6fb0",
  purple: "#7a4fa0",
  green: "#3f8f7a",
};

export const EYE_HEX: Record<HumanTraits["eyeColor"], string> = {
  black: "#241a17",
  "dark-brown": "#4a2d1b",
  brown: "#7a4a26",
  amber: "#b0762e",
  hazel: "#8b6b2e",
  green: "#4d8650",
  blue: "#4a7fb8",
  grey: "#8795a3",
};

/**
 * Brows are never dyed. Natural hair colours are used as they are, a little darker, and the dyed ones
 * fall back to dark brown. Facial hair is different: it is drawn in the hair colour or in a colour chosen
 * on its own.
 */
export const NATURAL_HAIR: Record<HumanTraits["hairColor"], string> = {
  black: "#1d1818",
  "dark-brown": "#33241e",
  brown: "#5c3e22",
  auburn: "#74301a",
  red: "#9d3a1b",
  blonde: "#b08c44",
  grey: "#a2a2a7",
  blue: "#33241e",
  purple: "#33241e",
  green: "#33241e",
};

/** Behind the head. A soft tint, so the picture has no frame of its own. */
export const BACKGROUND = "#e3eaf3";

/** The colours of the marks and mouth parts that do not depend on the person. */
export const MOUTH_INSIDE = "#b8434f";
export const TONGUE = "#ee8a94";
export const WATER = "#a9dcf5";
export const WATER_EDGE = "#5fa8d3";
export const ANGER = "#e0483f";
export const SPARKLE = "#ffcf4a";
export const HEART = "#e8506a";
export const SLEEP = "#7b8cc9";
export const PUPIL = "#241716";
export const WHITE = "#ffffff";
