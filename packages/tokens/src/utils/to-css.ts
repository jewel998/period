import { BRAND_STEPS } from "../constants/brand-steps.ts";
import type { ResolvedTheme } from "../types/theme.ts";
import { stepAfter } from "./resolve.ts";

/** Untitled UI's own default solid step. Overrides are only emitted when a theme differs. */
const DEFAULT_SOLID = "600";

type Mode = "light" | "dark";

/**
 * CSS custom properties for one theme and mode. The same function builds the
 * stylesheet at build time and applies user-made themes at runtime.
 */
export function themeToVars(theme: ResolvedTheme, mode: Mode): Record<string, string> {
  const vars: Record<string, string> = {};
  if (mode === "light") {
    for (const step of BRAND_STEPS) vars[`--color-brand-${step}`] = theme.scale[step];
  }
  if (theme.solid !== DEFAULT_SOLID) {
    vars["--color-bg-brand-solid"] = `var(--color-brand-${theme.solid})`;
    // Untitled UI darkens the solid on hover in light mode and lightens it in dark mode.
    const hover = stepAfter(theme.solid, mode === "light" ? 1 : -1);
    vars["--color-bg-brand-solid_hover"] = `var(--color-brand-${hover})`;
  }
  return vars;
}

function block(selector: string, vars: Record<string, string>): string {
  const body = Object.entries(vars)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n");
  return `${selector} {\n${body}\n}`;
}

/**
 * Unlayered on purpose: unlayered rules beat every @layer, so theme values win
 * over Tailwind's theme layer and Untitled UI's dark-mode layer regardless of
 * stylesheet order.
 */
export function themeToCss(theme: ResolvedTheme): string {
  const selector = `[data-theme="${theme.id}"]`;
  const parts = [block(selector, themeToVars(theme, "light"))];
  const dark = themeToVars(theme, "dark");
  if (Object.keys(dark).length > 0) parts.push(block(`${selector}.dark-mode`, dark));
  return parts.join("\n");
}
