import { describe, expect, it } from "vitest";

import { placeLabels, type LabelSpec } from "./place-labels.ts";

const THREE: LabelSpec[] = [
  { key: "last", width: 60, centre: 30 },
  { key: "fertile", width: 70, centre: 150 },
  { key: "next", width: 60, centre: "end" },
];

describe("placeLabels", () => {
  it("centres each name on its part of the line when there is room", () => {
    const result = placeLabels(THREE, 300);
    expect(result.last).toEqual({ left: 0, row: 0 });
    expect(result.fertile).toEqual({ left: 115, row: 0 });
    expect(result.next).toEqual({ left: 240, row: 0 });
  });

  it("keeps a name inside the edges, however near the edge its part is", () => {
    const result = placeLabels(
      [
        { key: "a", width: 80, centre: 10 },
        { key: "b", width: 80, centre: 295 },
      ],
      300,
    );
    expect(result.a?.left).toBe(0);
    expect(result.b?.left).toBe(220);
  });

  it("moves names apart along the row when they would touch", () => {
    const result = placeLabels(
      [THREE[0]!, { key: "fertile", width: 70, centre: 85 }, THREE[2]!],
      300,
    );
    expect(result.last?.left).toBe(0);
    // The fertile name is pushed right of the first by the gap.
    expect(result.fertile).toEqual({ left: 68, row: 0 });
    expect(result.next).toEqual({ left: 240, row: 0 });
  });

  it("puts the middle name on a second row when the row is too short for all three", () => {
    const result = placeLabels(THREE, 200);
    expect(result.last?.row).toBe(0);
    expect(result.next?.row).toBe(0);
    expect(result.fertile?.row).toBe(1);
    // It is centred on its own part, and inside the card.
    expect(result.fertile?.left).toBe(115);
  });

  it("never lets two names on one row overlap or leave the card", () => {
    for (const width of [160, 200, 240, 280, 320, 400]) {
      const result = placeLabels(THREE, width);
      const placed = THREE.map((spec) => ({
        ...spec,
        left: result[spec.key]?.left ?? -1,
        row: result[spec.key]?.row ?? 0,
      }));
      for (const row of [0, 1]) {
        const names = placed.filter((p) => p.row === row).toSorted((a, b) => a.left - b.left);
        const touching = names.filter((name, i) => {
          const before = names[i - 1];
          return before !== undefined && name.left < before.left + before.width;
        });
        const outside = names.filter((name) => name.left < 0 || name.left + name.width > width);
        expect({ touching, outside }).toEqual({ touching: [], outside: [] });
      }
    }
  });

  it("works with two names, and with one", () => {
    expect(placeLabels([THREE[0]!, THREE[2]!], 300).next).toEqual({ left: 240, row: 0 });
    expect(placeLabels([{ key: "only", width: 50, centre: 20 }], 300).only).toEqual({
      left: 0,
      row: 0,
    });
  });
});
