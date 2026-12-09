import type { BrandStep } from "../constants/brand-steps.ts";
import { oklchToHex, parseOklch } from "./color.ts";

/**
 * OKLCH lightness per step. Step 600 is held at 0.54 so brand text on white and
 * white text on the solid brand background both clear 4.5:1 for any hue.
 */
const LIGHTNESS: Record<BrandStep, number> = {
  "50": 0.975,
  "100": 0.95,
  "200": 0.9,
  "300": 0.83,
  "400": 0.74,
  "500": 0.64,
  "600": 0.54,
  "700": 0.46,
  "800": 0.38,
  "900": 0.31,
  "950": 0.24,
};

/** Chroma per step as a fraction of the seed chroma (the seed defines step 600). */
const CHROMA: Record<BrandStep, number> = {
  "50": 0.1,
  "100": 0.22,
  "200": 0.4,
  "300": 0.62,
  "400": 0.82,
  "500": 0.95,
  "600": 1,
  "700": 0.95,
  "800": 0.85,
  "900": 0.72,
  "950": 0.58,
};

export function generateScale(seed: string): Record<BrandStep, string> {
  const { c, h } = parseOklch(seed);
  const scale = {} as Record<BrandStep, string>;
  for (const step of Object.keys(LIGHTNESS) as BrandStep[]) {
    scale[step] = oklchToHex(LIGHTNESS[step], c * CHROMA[step], h);
  }
  return scale;
}
