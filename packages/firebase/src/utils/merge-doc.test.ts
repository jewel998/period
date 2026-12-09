import { describe, expect, it } from "vitest";

import { increment, remove } from "./field-op.ts";
import { joinPatches, mergeDoc } from "./merge-doc.ts";

describe("mergeDoc", () => {
  it("replaces named fields, merges maps and leaves the rest", () => {
    const before = { a: 1, days: { "08": { flow: "light", note: "x" } }, list: [1, 2] };
    const after = mergeDoc(before, {
      days: { "08": { flow: "heavy" }, "09": { flow: "light" } },
      list: [3],
    });
    expect(after).toEqual({
      a: 1,
      days: { "08": { flow: "heavy", note: "x" }, "09": { flow: "light" } },
      list: [3],
    });
    expect(before.days["08"].flow).toBe("light");
  });

  it("adds to a number, starting from zero, and removes fields", () => {
    expect(mergeDoc(null, { rev: increment(1) })).toEqual({ rev: 1 });
    expect(mergeDoc({ rev: 4, x: 1 }, { rev: increment(2), x: remove() })).toEqual({ rev: 6 });
  });

  it("applies increments inside maps", () => {
    expect(mergeDoc({ rev: { a: 1 } }, { rev: { a: increment(1), b: increment(1) } })).toEqual({
      rev: { a: 2, b: 1 },
    });
  });
});

describe("joinPatches", () => {
  it("lets the later change win and joins maps field by field", () => {
    expect(
      joinPatches({ days: { "08": { flow: "a" } }, x: 1 }, { days: { "08": { flow: "b" } }, y: 2 }),
    ).toEqual({
      days: { "08": { flow: "b" } },
      x: 1,
      y: 2,
    });
  });

  it("keeps a removal made after a value", () => {
    expect(joinPatches({ note: "x" }, { note: remove() })).toEqual({ note: remove() });
  });
});
