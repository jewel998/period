import type { SvgNode } from "@period/avatars/types/svg-node";
import type { ReactElement } from "react";
import { createElement } from "react";

/** Draws a node tree from `@period/avatars` as React elements. Nothing is written as raw HTML. */
export function SvgNodeView({ node }: { node: SvgNode }): ReactElement {
  const props: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(node.attrs)) props[toReactAttr(key)] = value;
  return createElement(
    node.tag,
    props,
    node.children?.map((child, index) => <SvgNodeView key={index} node={child} />),
  );
}

/** SVG attribute names with a dash are camel-cased in React ("stroke-width" is strokeWidth). */
function toReactAttr(name: string): string {
  return name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}
