import type { HumanTraits } from "@period/core/types/profile";

import type { SvgNode } from "../../types/svg-node.ts";
import { circle } from "../svg/svg-builders.ts";
import { mix } from "./color.ts";

/** Where freckles go: under each eye and across the bridge of the nose. Centre and half-size. */
export const FRECKLE_AREAS = [
  { x: 38, y: 89, rx: 10, ry: 4, share: 1 },
  { x: 82, y: 89, rx: 10, ry: 4, share: 1 },
  { x: 60, y: 81, rx: 6.5, ry: 2.6, share: 0.55 },
] as const;

const PER_AREA: Record<HumanTraits["freckles"], number> = { none: 0, light: 3, heavy: 6 };

/** A repeatable number in [0, 1) from a whole number, so the same face always has the same freckles. */
const unit = (seed: number): number => (Math.imul(seed + 1, 2654435761) >>> 0) / 2 ** 32;

/** Freckles spread evenly over each area with a small, fixed wobble, never in a grid or a clump. */
export function freckleNodes(level: HumanTraits["freckles"], skin: string): SvgNode[] {
  const color = mix(skin, "#4a2418", 0.4);
  const nodes: SvgNode[] = [];
  for (const [areaIndex, area] of FRECKLE_AREAS.entries()) {
    const count = Math.round(PER_AREA[level] * area.share);
    for (let i = 0; i < count; i += 1) {
      const seed = areaIndex * 100 + i;
      // A sunflower spiral covers the area evenly. The wobble keeps it from looking like a pattern.
      const radius = Math.sqrt((i + 0.5) / count) * (0.85 + 0.15 * unit(seed));
      const angle = i * 2.39996 + areaIndex + unit(seed + 50) * 0.6;
      nodes.push(
        circle(
          area.x + Math.cos(angle) * radius * area.rx,
          area.y + Math.sin(angle) * radius * area.ry,
          0.8 + unit(seed + 90) * 0.4,
          { fill: color },
        ),
      );
    }
  }
  return nodes;
}
