function parse(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

const part = (n: number) =>
  Math.round(Math.min(255, Math.max(0, n)))
    .toString(16)
    .padStart(2, "0");

/** Blends `a` towards `b`. 0 is `a`, 1 is `b`. */
export function mix(a: string, b: string, amount: number): string {
  const [ar, ag, ab] = parse(a);
  const [br, bg, bb] = parse(b);
  return `#${part(ar + (br - ar) * amount)}${part(ag + (bg - ag) * amount)}${part(ab + (bb - ab) * amount)}`;
}

export const darken = (hex: string, amount: number): string => mix(hex, "#000000", amount);
export const lighten = (hex: string, amount: number): string => mix(hex, "#ffffff", amount);
