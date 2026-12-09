import { ANGER, HEART, SLEEP, SPARKLE } from "../../constants/human-palette.ts";
import type { ExtraKind } from "../../types/expression.ts";
import type { SvgNode } from "../../types/svg-node.ts";
import { group, stroke } from "../svg/svg-builders.ts";
import { mix } from "./color.ts";
import { drop, heart, star } from "./marks.ts";

/** A capital Z drawn as a line, so the drawing needs no font. */
const zed = (x: number, y: number, size: number, width: number): SvgNode =>
  stroke(`M${x} ${y}H${x + size}L${x} ${y + size}H${x + size}`, SLEEP, width);

function marks(kind: ExtraKind, skin: string, ink: string): SvgNode[] {
  switch (kind) {
    case "sweat":
      return [drop(100, 48)];
    case "tears":
      return [drop(30, 88, 0.9), drop(90, 88, 0.9)];
    case "anger":
      return [
        stroke(
          "M89 38Q93.5 38 93.5 33.5M103 38Q98.5 38 98.5 33.5M89 45Q93.5 45 93.5 49.5M103 45Q98.5 45 98.5 49.5",
          ANGER,
          2.2,
        ),
      ];
    case "sparkles":
      return [star(101, 40, 6, SPARKLE), star(21, 46, 3.6, SPARKLE), star(95, 56, 2.6, SPARKLE)];
    case "zzz":
      return [zed(90, 30, 9, 2.4), zed(103, 22, 6, 2)];
    case "hearts":
      return [heart(100, 42, 5, HEART), heart(88, 33, 3, HEART)];
    case "bags":
      return [stroke("M34 83q6 3 12 0M74 83q6 3 12 0", mix(skin, ink, 0.5), 1.4)];
    case "drool":
      return [drop(66, 99, 0.55)];
  }
}

/** Small marks around the face: sweat, tears, sparkles and so on. */
export function extraNodes(kinds: readonly ExtraKind[], skin: string, ink: string): SvgNode[] {
  return kinds.map((kind) => group(marks(kind, skin, ink)));
}
