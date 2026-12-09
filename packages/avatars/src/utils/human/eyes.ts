import type { HumanTraits } from "@period/core/types/profile";

import { EYE_HEX, HEART, PUPIL, WATER, WHITE } from "../../constants/human-palette.ts";
import type { EyeKind } from "../../types/expression.ts";
import type { SvgNode } from "../../types/svg-node.ts";
import { circle, ellipse, group, path, rect, stroke } from "../svg/svg-builders.ts";
import { darken, lighten } from "./color.ts";
import { EYE_XS, EYE_Y, inner, rotate } from "./geometry.ts";
import { heart, star } from "./marks.ts";

export interface EyeShape {
  rx: number;
  ry: number;
  /** Degrees. Positive lifts the outer corner, negative drops it. */
  tilt: number;
  /** The share of the eye a heavy upper lid always covers, 0 to 1. */
  lid: number;
}

export const EYE_SHAPES: Record<HumanTraits["eyes"], EyeShape> = {
  round: { rx: 9.1, ry: 10.8, tilt: 0, lid: 0 },
  large: { rx: 10.4, ry: 12.2, tilt: 0, lid: 0 },
  almond: { rx: 9.8, ry: 9.4, tilt: 5, lid: 0 },
  narrow: { rx: 7.8, ry: 9.4, tilt: 0, lid: 0 },
  upturned: { rx: 9.4, ry: 9.8, tilt: 11, lid: 0 },
  downturned: { rx: 9.4, ry: 9.8, tilt: -11, lid: 0 },
  sleepy: { rx: 9.2, ry: 9.8, tilt: 0, lid: 0.3 },
  monolid: { rx: 9.8, ry: 9.2, tilt: 0, lid: 0.1 },
};

interface OpenOptions {
  /** Scales the eye, for a wide-eyed look. */
  grow?: number;
  /** Scales the pupil. */
  pupil?: number;
  sparkle?: boolean;
  /** Extra lid cover, 0 to 1, on top of the shape's own. */
  lid?: number;
  /** A lid cut at a slant, lower at the inner corner. */
  slant?: boolean;
}

interface Colors {
  eye: string;
  skin: string;
  ink: string;
}

function openEye(x: number, side: 1 | -1, shape: EyeShape, c: Colors, o: OpenOptions): SvgNode[] {
  const rx = shape.rx * (o.grow ?? 1);
  const ry = shape.ry * (o.grow ?? 1);
  const pupil = o.pupil ?? 1;
  const nodes: SvgNode[] = [
    ellipse(x, EYE_Y, rx, ry, { fill: darken(c.eye, 0.5) }),
    ellipse(x, EYE_Y + 0.37 * ry, 0.725 * rx, 0.485 * ry, { fill: lighten(c.eye, 0.35) }),
    ellipse(x, EYE_Y - 1, 0.4 * rx * pupil, 0.48 * ry * pupil, { fill: PUPIL }),
  ];
  if (o.sparkle) {
    nodes.push(star(x - 0.33 * rx, EYE_Y - 0.37 * ry, 0.42 * rx, WHITE));
    nodes.push(circle(x + 0.33 * rx, EYE_Y + 0.33 * ry, 0.14 * rx, { fill: WHITE }));
  } else {
    nodes.push(circle(x - 0.29 * rx, EYE_Y - 0.37 * ry, 0.29 * rx, { fill: WHITE }));
    nodes.push(circle(x + 0.33 * rx, EYE_Y + 0.35 * ry, 0.13 * rx, { fill: WHITE }));
  }
  nodes.push(
    stroke(
      `M${x - rx - 0.2} ${EYE_Y - 1}A${rx} ${ry} 0 0 1 ${x + rx + 0.2} ${EYE_Y - 1}`,
      c.ink,
      2.4,
    ),
  );
  const cover = Math.max(shape.lid, o.lid ?? 0);
  if (cover > 0 && !o.slant) {
    const edge = EYE_Y - ry + 2 * ry * cover;
    const half = rx * Math.sqrt(Math.max(0, 1 - ((edge - EYE_Y) / ry) ** 2));
    nodes.push(
      rect(x - rx - 3, EYE_Y - ry - 3, 2 * rx + 6, edge - (EYE_Y - ry - 3), { fill: c.skin }),
    );
    nodes.push(stroke(`M${x - half} ${edge}Q${x} ${edge - 1.4} ${x + half} ${edge}`, c.ink, 2));
  }
  if (o.slant) {
    // The lid is cut at a slant, lower at the inner corner. Its points run left to right.
    const top = EYE_Y - ry - 3;
    const innerY = EYE_Y - 0.08 * ry;
    const outerY = EYE_Y - 0.55 * ry;
    const leftY = side === 1 ? outerY : innerY;
    const rightY = side === 1 ? innerY : outerY;
    nodes.push(
      path(
        `M${x - rx - 3} ${top}L${x + rx + 3} ${top}L${x + rx + 3} ${rightY}L${x - rx - 3} ${leftY}Z`,
        { fill: c.skin },
      ),
    );
    nodes.push(
      stroke(`M${x - side * (rx - 0.8)} ${outerY}L${x + side * (rx - 0.8)} ${innerY}`, c.ink, 2.4),
    );
  }
  return nodes;
}

function eyeParts(kind: EyeKind, x: number, side: 1 | -1, shape: EyeShape, c: Colors): SvgNode[] {
  const w = shape.rx;
  switch (kind) {
    case "open":
      return openEye(x, side, shape, c, {});
    case "sparkle":
      return openEye(x, side, shape, c, { sparkle: true });
    case "wide":
      return openEye(x, side, shape, c, { grow: 1.1, pupil: 0.62 });
    case "half":
      return openEye(x, side, shape, c, { lid: 0.5 });
    case "grumpy":
      return openEye(x, side, shape, c, { slant: true });
    case "teary":
      return [
        ...openEye(x, side, shape, c, { grow: 1.06 }),
        ellipse(x, EYE_Y + 8.5, 0.78 * w, 2.6, { fill: WATER, opacity: 0.9 }),
        star(x + 0.33 * w, EYE_Y + 2, 2.4, WHITE),
      ];
    case "up":
      return [
        stroke(
          `M${x - 0.8 * w} ${EYE_Y + 3}Q${x} ${EYE_Y - 8} ${x + 0.8 * w} ${EYE_Y + 3}`,
          c.ink,
          2.8,
        ),
      ];
    case "down":
      return [
        stroke(
          `M${x - 0.8 * w} ${EYE_Y - 1}Q${x} ${EYE_Y + 7} ${x + 0.8 * w} ${EYE_Y - 1}`,
          c.ink,
          2.8,
        ),
      ];
    case "squint":
      return [
        stroke(
          `M${x - side * 0.75 * w} ${EYE_Y - 5}L${x + side * 0.55 * w} ${EYE_Y}L${x - side * 0.75 * w} ${EYE_Y + 5}`,
          c.ink,
          2.8,
        ),
      ];
    case "heart":
      return [
        heart(x, EYE_Y, 0.85 * w, HEART),
        circle(x - 0.28 * w, EYE_Y - 2.5, 1.5, { fill: WHITE }),
      ];
    case "spiral": {
      const r = 0.99 * w;
      return [
        circle(x, EYE_Y, r, { fill: WHITE, stroke: c.ink, "stroke-width": 1.4 }),
        stroke(
          `M${x} ${EYE_Y}c1.5 -1.5 3 .5 1.5 2.2c-2.2 2.2 -5.4 -.6 -3.4 -4c2.4 -3.6 7.4 -1 6 3.6c-1.6 5 -8.6 4.6 -9 -1.4`,
          c.ink,
          1.5,
        ),
      ];
    }
  }
}

/** Both eyes. The shape sets their size and tilt, the expression sets how they are drawn. */
export function eyeNodes(
  shapeId: HumanTraits["eyes"],
  colorId: HumanTraits["eyeColor"],
  kind: EyeKind,
  skin: string,
  ink: string,
): SvgNode[] {
  const shape = EYE_SHAPES[shapeId];
  const c: Colors = { eye: EYE_HEX[colorId], skin, ink };
  return EYE_XS.map((x, i) => {
    const side = inner(i);
    const parts = eyeParts(kind, x, side, shape, c);
    return shape.tilt === 0
      ? group(parts)
      : group(parts, { transform: rotate(side * shape.tilt, x, EYE_Y) });
  });
}
