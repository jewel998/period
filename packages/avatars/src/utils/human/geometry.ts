import { formatNumber } from "../svg/to-svg-string.ts";

/**
 * The chibi head is drawn on a 120 by 120 sheet and then scaled into the 100 by 100 avatar frame. The
 * head is round on top and widest at the eyes, with a soft jaw and a wide, flat chin.
 */
export const SHEET = 120;
export const HEAD_PATH =
  "M60 22C88 22 108 34 108 58C108 76 100 90 88 97C80 102 70 104 60 104C50 104 40 102 32 97C20 90 12 76 12 58C12 34 32 22 60 22Z";
export const EYE_Y = 72;
/** Left eye first. The left eye's inner corner is towards +x, the right eye's towards -x. */
export const EYE_XS = [40, 80] as const;
/** The mouth is drawn around y 84 and moved down onto the lower face. */
export const MOUTH_SHIFT = 3;

/** The whole sheet is drawn at this size inside the frame, so tall hair and ears are not cut off. */
export const FIT = 0.8;
export const FIT_TRANSFORM = `translate(50 50) scale(${FIT}) translate(${-SHEET / 2} ${-SHEET / 2})`;

/** +1 for the left eye and -1 for the right: the direction of its inner corner along x. */
export const inner = (index: number): 1 | -1 => (index === 0 ? 1 : -1);

export const rotate = (angle: number, x: number, y: number): string =>
  `rotate(${formatNumber(angle)} ${formatNumber(x)} ${formatNumber(y)})`;
