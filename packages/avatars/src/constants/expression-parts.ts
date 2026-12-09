/**
 * The parts an expression is made of. A mood is one choice from each list, so a new mood, or a mood a
 * person makes up, is a new combination and needs no new drawing code.
 */
export const EYE_KINDS = [
  "open",
  "sparkle",
  "wide",
  "up",
  "down",
  "squint",
  "heart",
  "spiral",
  "teary",
  "half",
  "grumpy",
] as const;

export const BROW_KINDS = ["relaxed", "flat", "worried", "angry", "sad", "raised"] as const;

export const MOUTH_KINDS = [
  "smile",
  "cat",
  "open",
  "big",
  "flat",
  "tilt",
  "frown",
  "wavy",
  "o",
  "grit",
  "tongue",
] as const;

export const EXTRA_KINDS = [
  "sweat",
  "tears",
  "anger",
  "sparkles",
  "zzz",
  "hearts",
  "bags",
  "drool",
] as const;
