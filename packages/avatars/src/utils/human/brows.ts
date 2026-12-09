import type { HumanTraits } from "@period/core/types/profile";

import { NATURAL_HAIR } from "../../constants/human-palette.ts";
import type { BrowKind } from "../../types/expression.ts";
import type { SvgNode } from "../../types/svg-node.ts";
import { stroke } from "../svg/svg-builders.ts";
import { darken } from "./color.ts";
import { EYE_XS, inner } from "./geometry.ts";

/** Height of the outer end, height of the inner end, and how far the middle bows up (negative) or down. */
const SHAPES: Record<BrowKind, readonly [outer: number, inner: number, bend: number]> = {
  relaxed: [58, 58.5, -2],
  flat: [58, 58, 0],
  worried: [61, 55, 0],
  angry: [54, 60, 0],
  sad: [61, 56, 0],
  raised: [54, 54, -2.5],
};

/** The brow style sets the weight and the arch, the expression sets the angle. */
const STYLES: Record<HumanTraits["brows"], readonly [width: number, arch: number]> = {
  straight: [2.2, 0],
  arched: [2, -2.2],
  thick: [3.6, 0],
  thin: [1.3, 0],
};

/** Brows are never dyed, so a dyed hair colour falls back to a natural brown. */
export const browColor = (hairColor: HumanTraits["hairColor"]): string =>
  darken(NATURAL_HAIR[hairColor], 0.1);

export function browNodes(
  style: HumanTraits["brows"],
  kind: BrowKind,
  hairColor: HumanTraits["hairColor"],
): SvgNode[] {
  const [outer, innerY, bend] = SHAPES[kind];
  const [width, arch] = STYLES[style];
  const color = browColor(hairColor);
  return EYE_XS.map((x, i) => {
    const side = inner(i);
    const middle = (outer + innerY) / 2 + bend + arch;
    return stroke(
      `M${x - side * 7} ${outer}Q${x} ${middle} ${x + side * 7} ${innerY}`,
      color,
      width,
    );
  });
}
