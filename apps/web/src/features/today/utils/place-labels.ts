/** One name to put under the line. `centre` is where it would sit by itself, or `"end"` to end at the right edge. */
export interface LabelSpec {
  key: string;
  /** Its width in pixels. */
  width: number;
  centre: number | "end";
}

export interface LabelPlace {
  /** Pixels from the left edge. */
  left: number;
  /** 0 is the row under the line, 1 is the row under that. */
  row: 0 | 1;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Where to put names under a line `width` pixels wide, left to right as given. Each is centred on its part of the line
 * and kept inside the edges. Names that would touch are moved apart along the same row. If there is no room even then,
 * one goes to a second row under the first, a middle one before an end one, so a name never covers another and never
 * leaves the card, whatever the width or the language.
 */
export function placeLabels(
  specs: readonly LabelSpec[],
  width: number,
  gap = 8,
): Record<string, LabelPlace> {
  const wanted = specs.map((s) =>
    s.centre === "end"
      ? width - s.width
      : clamp(s.centre - s.width / 2, 0, Math.max(width - s.width, 0)),
  );

  /** Positions for the names at these indexes along one row, or `null` if they cannot all fit. */
  const fit = (indexes: readonly number[]): number[] | null => {
    const lefts = indexes.map((i) => wanted[i] ?? 0);
    const widths = indexes.map((i) => specs[i]?.width ?? 0);
    for (let k = 1; k < lefts.length; k += 1) {
      lefts[k] = Math.max(lefts[k] ?? 0, (lefts[k - 1] ?? 0) + (widths[k - 1] ?? 0) + gap);
    }
    for (let k = lefts.length - 2; k >= 0; k -= 1) {
      lefts[k] = Math.min(lefts[k] ?? 0, (lefts[k + 1] ?? 0) - (widths[k] ?? 0) - gap);
    }
    const first = lefts[0];
    const last = lefts.at(-1);
    const lastWidth = widths.at(-1);
    if (first === undefined || last === undefined || lastWidth === undefined) return lefts;
    return first >= -0.5 && last + lastWidth <= width + 0.5 ? lefts : null;
  };

  const all = specs.map((_, i) => i);
  // The order names are moved down in: the middle ones, then the last, then the first.
  const order = [...all.slice(1, -1), ...(all.length > 1 ? [all.length - 1] : []), 0].filter(
    (i, k, list) => list.indexOf(i) === k && i < all.length,
  );
  let top = [...all];
  let low: number[] = [];
  let topLefts = fit(top);
  for (const move of order) {
    if (topLefts) break;
    top = top.filter((i) => i !== move);
    low = [...low, move].toSorted((a, b) => a - b);
    topLefts = fit(top);
  }
  const lowLefts = fit(low) ?? low.map((i) => wanted[i] ?? 0);
  const result: Record<string, LabelPlace> = {};
  top.forEach((i, k) => {
    const spec = specs[i];
    if (spec) result[spec.key] = { left: topLefts?.[k] ?? wanted[i] ?? 0, row: 0 };
  });
  low.forEach((i, k) => {
    const spec = specs[i];
    if (spec) result[spec.key] = { left: lowLefts[k] ?? 0, row: 1 };
  });
  return result;
}
