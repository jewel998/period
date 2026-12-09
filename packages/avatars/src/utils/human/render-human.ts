import type { HumanTraits } from "@period/core/types/profile";

import { BACKGROUND, HAIR_HEX, SKIN } from "../../constants/human-palette.ts";
import type { AvatarFocus } from "../../types/avatar-focus.ts";
import type { Expression } from "../../types/expression.ts";
import type { SvgNode } from "../../types/svg-node.ts";
import { circle, ellipse, group, path, rect, root } from "../svg/svg-builders.ts";
import { formatNumber } from "../svg/to-svg-string.ts";
import { browNodes } from "./brows.ts";
import { mix } from "./color.ts";
import { extraNodes } from "./extras.ts";
import { eyeNodes } from "./eyes.ts";
import { facialHairBehind, facialHairOver } from "./facial-hair.ts";
import { freckleNodes } from "./freckles.ts";
import { FIT, FIT_TRANSFORM, HEAD_PATH } from "./geometry.ts";
import { hairLayers } from "./hair.ts";
import { mouthNodes } from "./mouth.ts";

const n = formatNumber;

/** The square (x, y, size) each focus is cropped to, in the sheet's own 120 by 120 coordinates. */
const FOCUS: Record<AvatarFocus, readonly [x: number, y: number, size: number]> = {
  full: [0, 0, 120],
  head: [4, 4, 112],
  eyes: [28, 40, 64],
  brows: [28, 30, 64],
  "lower-face": [24, 50, 72],
  cheeks: [20, 40, 80],
};

/** The viewBox for a crop, in the 100 by 100 frame, which holds the sheet at `FIT` size. */
export function focusViewBox(focus: AvatarFocus): string {
  if (focus === "full") return "0 0 100 100";
  const [x, y, size] = FOCUS[focus];
  const side = size * FIT;
  return `${n(50 + (x - 60) * FIT)} ${n(50 + (y - 60) * FIT)} ${n(side)} ${n(side)}`;
}

/**
 * One chibi in one expression. The same traits and expression always give the same drawing. The
 * expression changes only the eyes, brows, mouth, blush and small marks, so a new mood costs no new
 * artwork.
 */
export function renderHumanAvatar(
  traits: HumanTraits,
  expression: Expression,
  focus: AvatarFocus = "full",
): SvgNode {
  const skin = SKIN[traits.skin];
  const ink = mix(skin.base, "#1f100d", 0.85);
  const line = mix(skin.base, "#3a1f1a", 0.55);
  const hair = hairLayers(traits.hair, HAIR_HEX[traits.hairColor]);
  // Facial hair follows the hair on the head unless it has a colour of its own.
  const facial =
    HAIR_HEX[traits.facialHairColor === "match" ? traits.hairColor : traits.facialHairColor];
  const ear = (x: number): SvgNode =>
    circle(x, 62, 5.4, { fill: skin.base, stroke: line, "stroke-width": 1.6 });
  const blush = (x: number): SvgNode =>
    ellipse(x, 83, 7, 4.2, { fill: skin.blush, opacity: expression.blush });
  return root(
    [
      rect(0, 0, 100, 100, { fill: BACKGROUND }),
      group(
        [
          ...hair.back,
          ear(12.5),
          ear(107.5),
          path(HEAD_PATH, {
            fill: skin.base,
            stroke: line,
            "stroke-width": 1.8,
            "stroke-linejoin": "round",
          }),
          blush(29),
          blush(91),
          ...facialHairBehind(traits.facialHair, facial),
          ...eyeNodes(traits.eyes, traits.eyeColor, expression.eyes, skin.base, ink),
          // Freckles go after the eyes, which paint skin over their own lids.
          ...freckleNodes(traits.freckles, skin.base),
          mouthNodes(expression.mouth, ink),
          ...facialHairOver(traits.facialHair, facial),
          ...hair.front,
          ...browNodes(traits.brows, expression.brows, traits.hairColor),
          ...extraNodes(expression.extras, skin.base, ink),
        ],
        { transform: FIT_TRANSFORM },
      ),
    ],
    focusViewBox(focus),
  );
}
