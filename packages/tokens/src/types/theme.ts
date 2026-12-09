import type { BrandStep } from "../constants/brand-steps.ts";

export type ResolvedTheme = {
  id: string;
  name: string;
  scale: Record<BrandStep, string>;
  /** Step used for solid brand backgrounds (buttons). White text sits on it. */
  solid: BrandStep;
};
