import { BRAND_STEPS } from "../constants/brand-steps.ts";
import type { ResolvedTheme } from "../types/theme.ts";
import { contrast, lightness } from "./color.ts";
import { stepAfter } from "./resolve.ts";

const WHITE = "#ffffff";
const DARK_SURFACE = "#0c0e12"; // Untitled UI neutral-950, the dark page background

type Pair = { name: string; fg: string; bg: string; min: number };

/**
 * Colour pairs that Untitled UI's semantic tokens put together, with the WCAG
 * minimum each must reach. Returns human-readable problems, empty when fine.
 */
export function checkTheme(theme: ResolvedTheme): string[] {
  const s = theme.scale;
  const issues: string[] = [];

  const pairs: Pair[] = [
    { name: "white on solid brand", fg: WHITE, bg: s[theme.solid], min: 4.5 },
    {
      name: "white on solid brand (light hover)",
      fg: WHITE,
      bg: s[stepAfter(theme.solid, 1)],
      min: 4.5,
    },
    {
      name: "white on solid brand (dark hover)",
      fg: WHITE,
      bg: s[stepAfter(theme.solid, -1)],
      min: 3,
    },
    { name: "brand-600 text on white", fg: s["600"], bg: WHITE, min: 4.5 },
    { name: "brand-700 text on white", fg: s["700"], bg: WHITE, min: 4.5 },
    { name: "brand-700 text on brand-50", fg: s["700"], bg: s["50"], min: 4.5 },
    { name: "brand-900 text on white", fg: s["900"], bg: WHITE, min: 7 },
    { name: "brand-500 border/icon on white", fg: s["500"], bg: WHITE, min: 3 },
    { name: "brand-400 border on dark surface", fg: s["400"], bg: DARK_SURFACE, min: 3 },
    { name: "brand-500 icon on dark surface", fg: s["500"], bg: DARK_SURFACE, min: 3 },
  ];

  for (const { name, fg, bg, min } of pairs) {
    const ratio = contrast(fg, bg);
    if (ratio < min) issues.push(`${name}: ${ratio.toFixed(2)}:1, needs ${min}:1`);
  }

  for (let i = 1; i < BRAND_STEPS.length; i++) {
    const prev = BRAND_STEPS[i - 1] as (typeof BRAND_STEPS)[number];
    const step = BRAND_STEPS[i] as (typeof BRAND_STEPS)[number];
    if (lightness(s[step]) >= lightness(s[prev])) {
      issues.push(`steps ${prev} to ${step} are not getting darker`);
    }
  }
  return issues;
}
