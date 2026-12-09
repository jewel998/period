/**
 * A drawing as plain data. React draws it as elements and `toSvgString` writes it as text, so the same
 * avatar can appear on screen, in an export, or in a test, and nothing is ever injected as raw HTML.
 */
export type SvgTag = "svg" | "g" | "path" | "circle" | "ellipse" | "rect";

export type SvgAttrValue = string | number;

export interface SvgNode {
  tag: SvgTag;
  attrs: Readonly<Record<string, SvgAttrValue>>;
  children?: readonly SvgNode[];
}
