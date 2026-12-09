import type { LengthRange } from "../../types/cycle-profile.ts";

/**
 * Changes one of the three numbers of a range and keeps the order: shortest, then usual, then longest.
 * Raising a number past the one above it pushes that one up, and lowering it past the one below pulls
 * that one down, so the three always stay valid. The result stays inside `min` to `max`.
 */
export function setRangeValue(
  range: LengthRange,
  key: keyof LengthRange,
  value: number,
  min: number,
  max: number,
): LengthRange {
  const v = Math.min(max, Math.max(min, Math.round(value)));
  if (key === "shortest") {
    const usual = Math.max(range.usual, v);
    return { shortest: v, usual, longest: Math.max(range.longest, usual) };
  }
  if (key === "usual") {
    return {
      shortest: Math.min(range.shortest, v),
      usual: v,
      longest: Math.max(range.longest, v),
    };
  }
  const usual = Math.min(range.usual, v);
  return { shortest: Math.min(range.shortest, usual), usual, longest: v };
}
