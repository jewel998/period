import { clampChroma, converter, formatHex, parse, wcagContrast } from "culori";

const toOklch = converter("oklch");

export function parseOklch(css: string): { l: number; c: number; h: number } {
  const parsed = parse(css);
  if (!parsed) throw new Error(`Invalid colour: ${css}`);
  const { l, c, h } = toOklch(parsed);
  return { l, c, h: h ?? 0 };
}

/** OKLCH to #rrggbb, reducing chroma until the colour fits in sRGB. */
export function oklchToHex(l: number, c: number, h: number): string {
  return formatHex(clampChroma({ mode: "oklch", l, c, h }, "oklch"));
}

/** WCAG 2.x contrast ratio between two CSS colours. */
export function contrast(a: string, b: string): number {
  return wcagContrast(a, b);
}

export function lightness(css: string): number {
  return parseOklch(css).l;
}
