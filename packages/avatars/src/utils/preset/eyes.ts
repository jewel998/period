import type { MoodCategory } from "@period/core/types/profile";

import type { SvgNode } from "../../types/svg-node.ts";
import { darken } from "../human/color.ts";
import { circle, ellipse, path } from "../svg/svg-builders.ts";
import { formatNumber } from "../svg/to-svg-string.ts";

const n = formatNumber;

/**
 * How a mood changes the lids of a character's eyes. `top` and `bottom` are how much of the eye each
 * lid covers (0 to 1), and `tilt` slants the upper lid: positive lowers the outer end (a sad eye),
 * negative lowers the inner end (an angry one). `scale` makes the eye bigger or smaller.
 */
interface Lids {
  top: number;
  bottom: number;
  tilt: number;
  scale: number;
}

export const MOOD_LIDS: Record<MoodCategory, Lids> = {
  happy: { top: 0.08, bottom: 0.3, tilt: 0, scale: 1 },
  calm: { top: 0.2, bottom: 0, tilt: 0, scale: 1 },
  energetic: { top: 0, bottom: 0, tilt: 0, scale: 1.12 },
  low: { top: 0.42, bottom: 0, tilt: 0.3, scale: 0.98 },
  irritable: { top: 0.36, bottom: 0, tilt: -0.42, scale: 1 },
};

interface EyeBox {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** 1 for the eye on the viewer's right, -1 for the left. */
  side: 1 | -1;
}

/**
 * A lid over one end of an eye: the crescent between the eye's own outline and a curved lid edge. The
 * crescent is filled in the colour round the eye, so drawn over the eye it is an eyelid. It also returns
 * the lid edge as path data, so a lash line can follow it.
 */
function lidCap(
  box: EyeBox,
  fraction: number,
  tilt: number,
  from: "top" | "bottom",
  fill: string,
): { node: SvgNode; edge: string } | null {
  const { x, y, rx, ry, side } = box;
  if (fraction <= 0 || fraction >= 1) return null;
  // The lid's edge crosses the eye's middle line at `c0`, and slopes by `tilt` towards the outer corner.
  const c0 = from === "top" ? y - ry + 2 * ry * fraction : y + ry - 2 * ry * fraction;
  const m = tilt * side;
  const d = c0 - y;
  const a = 1 / (rx * rx) + (m * m) / (ry * ry);
  const b = (2 * m * d) / (ry * ry);
  const c = (d * d) / (ry * ry) - 1;
  const disc = b * b - 4 * a * c;
  if (disc <= 0) return null;
  const u1 = (-b - Math.sqrt(disc)) / (2 * a);
  const u2 = (-b + Math.sqrt(disc)) / (2 * a);
  const p1 = [x + u1, c0 + m * u1] as const;
  const p2 = [x + u2, c0 + m * u2] as const;
  const chord = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const centreAbove = y < c0;
  const large = from === "top" ? (centreAbove ? 1 : 0) : centreAbove ? 0 : 1;
  const d1 = `${n(p1[0])} ${n(p1[1])}`;
  const d2 = `${n(p2[0])} ${n(p2[1])}`;
  // The lid edge bulges up like a real eyelid, by about half as much as the eye's own outline does.
  const bulge = Math.max(0.35, chord * (from === "top" ? 0.2 : 0.14));
  const radius = (chord * chord) / 4 / bulge / 2 + bulge / 2;
  const edge = `M${d1}A${n(radius)} ${n(radius)} 0 0 1 ${d2}`;
  const shape =
    from === "top"
      ? `M${d1}A${n(rx)} ${n(ry)} 0 ${large} 1 ${d2}A${n(radius)} ${n(radius)} 0 0 0 ${d1}Z`
      : `M${d2}A${n(rx)} ${n(ry)} 0 ${large} 1 ${d1}A${n(radius)} ${n(radius)} 0 0 1 ${d2}Z`;
  return { node: path(shape, { fill }), edge };
}

interface RoundEye {
  box: EyeBox;
  /** The eye itself: the dark of an animal's eye, or the colour of its iris. */
  iris: string;
  pupil: string;
  /** The colour round the eye, which the lids are drawn in. */
  lid: string;
  lash: string;
  mood: MoodCategory;
  /** A cat's eye has a slit for a pupil. */
  slit?: boolean;
  /** Draw the white of the eye (for owls and pandas). */
  white?: string;
  /** How much of the eye the iris fills, from 0 to 1. Defaults to a smaller iris with white round it. */
  irisFill?: number;
  /** A thin outline round the white of the eye. */
  rim?: string;
  /** Lash flick at the outer corner. */
  flick?: boolean;
  /** Line width of the upper lash line. */
  lashWidth?: number;
}

/** One expressive eye: an iris with a highlight, lids from the mood, and a lash line. */
export function creatureEye(o: RoundEye): SvgNode[] {
  const lids = MOOD_LIDS[o.mood];
  const { x, y, side } = o.box;
  const rx = o.box.rx * lids.scale;
  const ry = o.box.ry * lids.scale;
  const box = { ...o.box, rx, ry };
  const fill = o.irisFill ?? 0.74;
  const irisRx = o.white ? rx * fill : rx;
  const irisRy = o.white ? ry * Math.min(1, fill + 0.12) : ry;
  const nodes: SvgNode[] = [];
  if (o.white) {
    nodes.push(
      ellipse(x, y, rx, ry, {
        fill: o.white,
        ...(o.rim ? { stroke: o.rim, "stroke-width": 0.7 } : {}),
      }),
    );
  }
  nodes.push(ellipse(x, y + (o.white ? ry * 0.04 : 0), irisRx, irisRy, { fill: o.iris }));
  if (o.white) {
    // The darker top of the iris, and a lighter lower half.
    nodes.push(
      ellipse(x, y - irisRy * 0.4, irisRx * 0.92, irisRy * 0.52, {
        fill: darken(o.iris, 0.4),
        opacity: 0.55,
      }),
      ellipse(x, y + irisRy * 0.46, irisRx * 0.78, irisRy * 0.46, {
        fill: "#ffffff",
        opacity: 0.3,
      }),
    );
  }
  nodes.push(
    o.slit
      ? ellipse(x, y, irisRx * 0.3, irisRy * 0.86, { fill: o.pupil })
      : ellipse(
          x,
          y + irisRy * 0.04,
          irisRx * (o.white ? 0.46 : 0.62),
          irisRy * (o.white ? 0.46 : 0.62),
          {
            fill: o.pupil,
          },
        ),
    circle(x - irisRx * 0.32 * side * -1, y - irisRy * 0.36, Math.max(0.9, irisRx * 0.28), {
      fill: "#ffffff",
      opacity: 0.95,
    }),
    circle(x + irisRx * 0.34 * side * -1, y + irisRy * 0.42, Math.max(0.5, irisRx * 0.12), {
      fill: "#ffffff",
      opacity: 0.8,
    }),
  );
  const top = lidCap(box, lids.top, lids.tilt, "top", o.lid);
  const bottom = lidCap(box, lids.bottom, 0, "bottom", o.lid);
  if (bottom) nodes.push(bottom.node);
  if (top) nodes.push(top.node);
  const width = o.lashWidth ?? 0;
  if (width > 0) {
    const lash = (d: string, w: number, opacity = 1) =>
      path(d, {
        fill: "none",
        stroke: o.lash,
        "stroke-width": w,
        "stroke-linecap": "round",
        opacity,
      });
    // The upper lash follows the top of the eye, or the lid when there is one.
    if (top) {
      nodes.push(lash(top.edge, width));
    } else {
      nodes.push(lash(`M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 0 1 ${n(x + rx)} ${n(y)}`, width));
    }
    if (o.flick) {
      const ox = x + side * rx;
      nodes.push(lash(`M${n(ox)} ${n(y - ry * 0.3)}l${n(side * 2.6)} ${n(-1.9)}`, width * 0.85));
    }
    nodes.push(
      lash(
        `M${n(x - rx * 0.8)} ${n(y + ry * 0.7)}Q${n(x)} ${n(y + ry * 1.08)} ${n(x + rx * 0.8)} ${n(y + ry * 0.7)}`,
        0.5,
        0.45,
      ),
    );
  }
  return nodes;
}
