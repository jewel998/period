import type { SvgAttrValue, SvgNode, SvgTag } from "../../types/svg-node.ts";

type Attrs = Readonly<Record<string, SvgAttrValue>>;

function node(tag: SvgTag, attrs: Attrs, children?: readonly SvgNode[]): SvgNode {
  return children ? { tag, attrs, children } : { tag, attrs };
}

export const path = (d: string, attrs: Attrs = {}): SvgNode => node("path", { d, ...attrs });
export const circle = (cx: number, cy: number, r: number, attrs: Attrs = {}): SvgNode =>
  node("circle", { cx, cy, r, ...attrs });
export const ellipse = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  attrs: Attrs = {},
): SvgNode => node("ellipse", { cx, cy, rx, ry, ...attrs });
export const rect = (
  x: number,
  y: number,
  width: number,
  height: number,
  attrs: Attrs = {},
): SvgNode => node("rect", { x, y, width, height, ...attrs });
export const group = (children: readonly SvgNode[], attrs: Attrs = {}): SvgNode =>
  node("g", attrs, children);

/** A stroked line that does not fill: brows, eyelids, mouths. */
export const stroke = (d: string, color: string, width: number): SvgNode =>
  path(d, {
    fill: "none",
    stroke: color,
    "stroke-width": width,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });

/** The drawing's root. Every avatar is a 100 by 100 square. */
export const AVATAR_VIEWBOX = "0 0 100 100";
export const root = (children: readonly SvgNode[], viewBox: string = AVATAR_VIEWBOX): SvgNode =>
  node("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox }, children);
