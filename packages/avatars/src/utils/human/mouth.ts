import { MOUTH_INSIDE, TONGUE, WHITE } from "../../constants/human-palette.ts";
import type { MouthKind } from "../../types/expression.ts";
import type { SvgNode } from "../../types/svg-node.ts";
import { ellipse, group, path, rect, stroke } from "../svg/svg-builders.ts";
import { MOUTH_SHIFT } from "./geometry.ts";

const open = (d: string, ink: string): SvgNode =>
  path(d, { fill: MOUTH_INSIDE, stroke: ink, "stroke-width": 1.8, "stroke-linejoin": "round" });

function shape(kind: MouthKind, ink: string): SvgNode[] {
  switch (kind) {
    case "smile":
      return [stroke("M54 84Q60 90 66 84", ink, 2)];
    case "cat":
      return [stroke("M60 84Q57.5 88.5 53 85.5M60 84Q62.5 88.5 67 85.5", ink, 2)];
    case "open":
      return [
        open("M52 82Q60 81 68 82Q67 92 60 92Q53 92 52 82Z", ink),
        ellipse(60, 89.4, 3.4, 1.8, { fill: TONGUE }),
      ];
    case "big":
      return [
        open("M49 81Q60 80 71 81Q70 96 60 96Q50 96 49 81Z", ink),
        ellipse(60, 92.4, 5, 2.6, { fill: TONGUE }),
      ];
    case "flat":
      return [stroke("M55 86L65 86", ink, 2)];
    case "tilt":
      return [stroke("M55 87L65 85", ink, 2)];
    case "frown":
      return [stroke("M54 90Q60 83.5 66 90", ink, 2)];
    case "wavy":
      return [stroke("M51 86q2.3 -3.4 4.6 0t4.6 0t4.6 0t4.6 0", ink, 2)];
    case "o":
      return [
        ellipse(60, 87, 2.8, 3.4, {
          fill: MOUTH_INSIDE,
          stroke: ink,
          "stroke-width": 1.4,
        }),
      ];
    case "grit":
      return [
        rect(51, 82, 18, 9, { rx: 3, fill: WHITE, stroke: ink, "stroke-width": 1.8 }),
        stroke("M57 82V91M63 82V91M51 86.5H69", ink, 1.2),
      ];
    case "tongue":
      return [
        stroke("M54 84Q60 90 66 84", ink, 2),
        path("M59 88.4Q60 94 64.4 91.6Q65.4 88.6 63.6 87.6Z", {
          fill: TONGUE,
          stroke: ink,
          "stroke-width": 1.2,
          "stroke-linejoin": "round",
        }),
      ];
  }
}

/** The mouth, moved down onto the lower face. */
export function mouthNodes(kind: MouthKind, ink: string): SvgNode {
  return group(shape(kind, ink), { transform: `translate(0 ${MOUTH_SHIFT})` });
}
