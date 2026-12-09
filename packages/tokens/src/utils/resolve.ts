import { BRAND_STEPS } from "../constants/brand-steps.ts";
import type { BrandStep } from "../constants/brand-steps.ts";
import type { ThemeDefinition } from "../schemas/theme-definition.ts";
import type { ResolvedTheme } from "../types/theme.ts";
import { contrast } from "./color.ts";
import { generateScale } from "./scale.ts";

const WHITE = "#ffffff";
/** Untitled UI uses step 600 for solid brand backgrounds; we keep it when white text passes. */
const SOLID_CANDIDATES: BrandStep[] = ["600", "700", "800"];

export function resolveTheme(def: ThemeDefinition): ResolvedTheme {
  const scale = { ...(def.seed ? generateScale(def.seed) : {}), ...def.steps } as Record<
    BrandStep,
    string
  >;
  for (const step of BRAND_STEPS) {
    if (!scale[step]) throw new Error(`Theme "${def.id}" is missing step ${step}`);
  }
  const solid = SOLID_CANDIDATES.find((s) => contrast(WHITE, scale[s]) >= 4.5) ?? "800";
  return { id: def.id, name: def.name, scale, solid };
}

export function stepAfter(step: BrandStep, offset: number): BrandStep {
  const i = BRAND_STEPS.indexOf(step) + offset;
  return BRAND_STEPS[Math.min(Math.max(i, 0), BRAND_STEPS.length - 1)] as BrandStep;
}
