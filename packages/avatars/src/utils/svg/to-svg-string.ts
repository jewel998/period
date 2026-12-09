import type { SvgNode } from "../../types/svg-node.ts";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escape(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
}

/** At most two decimals, so output is short and the same on every machine. */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) throw new RangeError(`Not a finite number: ${value}`);
  return String(Math.round(value * 100) / 100);
}

/** Writes a node tree as SVG text. Every value is escaped, and a number that is not finite throws. */
export function toSvgString(node: SvgNode): string {
  const attrs = Object.entries(node.attrs)
    .map(
      ([key, value]) =>
        ` ${key}="${escape(typeof value === "number" ? formatNumber(value) : value)}"`,
    )
    .join("");
  if (!node.children || node.children.length === 0) return `<${node.tag}${attrs}/>`;
  return `<${node.tag}${attrs}>${node.children.map(toSvgString).join("")}</${node.tag}>`;
}
