import * as v from "valibot";

import { BRAND_STEPS } from "../constants/brand-steps.ts";

/** Only #rrggbb is accepted, so a theme value can never carry arbitrary CSS. */
const HexColor = v.pipe(v.string(), v.regex(/^#[0-9a-fA-F]{6}$/, "expected #rrggbb"));

const ThemeId = v.pipe(v.string(), v.regex(/^[a-z][a-z0-9-]{1,31}$/, "expected a lowercase slug"));

/**
 * A theme is a seed colour, explicit steps, or both. Explicit steps win over
 * generated ones, so a seed can be used as a starting point and hand-tuned.
 */
export const ThemeDefinitionSchema = v.pipe(
  v.object({
    id: ThemeId,
    name: v.pipe(v.string(), v.minLength(1), v.maxLength(40)),
    seed: v.optional(HexColor),
    steps: v.optional(v.record(v.picklist(BRAND_STEPS), HexColor)),
  }),
  v.check(
    (t) => t.seed !== undefined || BRAND_STEPS.every((s) => t.steps?.[s] !== undefined),
    "a theme needs a seed or all 11 steps",
  ),
);

export type ThemeDefinition = v.InferOutput<typeof ThemeDefinitionSchema>;
