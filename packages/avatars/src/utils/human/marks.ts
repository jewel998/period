import { WATER, WATER_EDGE } from "../../constants/human-palette.ts";
import type { SvgNode } from "../../types/svg-node.ts";
import { path } from "../svg/svg-builders.ts";

/** A four-point sparkle centred on (x, y). */
export function star(x: number, y: number, r: number, fill: string): SvgNode {
  const k = r * 0.28;
  return path(
    `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`,
    { fill },
  );
}

/** A heart centred on (x, y). */
export function heart(x: number, y: number, r: number, fill: string): SvgNode {
  return path(
    `M${x} ${y + r}C${x - r * 1.6} ${y - r * 0.2} ${x - r * 0.6} ${y - r * 1.2} ${x} ${y - r * 0.4}C${x + r * 0.6} ${y - r * 1.2} ${x + r * 1.6} ${y - r * 0.2} ${x} ${y + r}Z`,
    { fill },
  );
}

/** A water drop whose point is above (x, y). Used for sweat, tears and drool. */
export function drop(x: number, y: number, scale = 1): SvgNode {
  const s = scale;
  return path(
    `M${x} ${y - 7 * s}Q${x + 5 * s} ${y + s} ${x} ${y + 3.6 * s}Q${x - 5 * s} ${y + s} ${x} ${y - 7 * s}Z`,
    { fill: WATER, stroke: WATER_EDGE, "stroke-width": 1.1, "stroke-linejoin": "round" },
  );
}
