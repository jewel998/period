import { describe, expect, it } from "vitest";

import { HAIR_GROUPS, HUMAN_TRAITS } from "../../constants/avatars.ts";
import { createRandom } from "../simulate/persona.ts";
import {
  countHumanCombinations,
  decodeHumanTraits,
  applyLook,
  defaultHumanTraits,
  encodeHumanTraits,
  hairGroupOf,
  isValidHumanTraits,
  randomHumanTraits,
} from "./human-traits.ts";

describe("the human avatar builder", () => {
  it("offers millions of combinations", () => {
    // hair, hair colour, skin, gender, freckles, eyes, eye colour, brows, facial hair, facial hair colour
    const expected = 23 * 10 * 10 * 3 * 3 * 8 * 8 * 4 * 5 * 11;
    expect(countHumanCombinations()).toBe(expected);
    expect(countHumanCombinations()).toBe(291_456_000);
  });

  it("never gives a random feminine look facial hair, but does give it to others", () => {
    const random = createRandom(23);
    const faces = Array.from({ length: 3000 }, () => randomHumanTraits(random));
    const feminine = faces.filter((traits) => traits.gender === "female");
    expect(feminine.length).toBeGreaterThan(500);
    expect(feminine.every((traits) => traits.facialHair === "none")).toBe(true);
    const others = faces.filter((traits) => traits.gender !== "female");
    const seen = new Set(others.map((traits) => traits.facialHair));
    expect([...seen].toSorted()).toEqual([...HUMAN_TRAITS.facialHair].toSorted());
  });

  it("puts every hairstyle in exactly one length group", () => {
    const grouped = Object.values(HAIR_GROUPS).flat();
    expect([...grouped].toSorted()).toEqual([...HUMAN_TRAITS.hair].toSorted());
    for (const hair of HUMAN_TRAITS.hair) {
      expect((HAIR_GROUPS[hairGroupOf(hair)] as readonly string[]).includes(hair)).toBe(true);
    }
  });

  it("has no duplicate option in any list", () => {
    for (const list of Object.values(HUMAN_TRAITS)) {
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it("starts from a valid look for each gender, and the look is only a starting point", () => {
    for (const gender of HUMAN_TRAITS.gender) {
      const traits = defaultHumanTraits(gender);
      expect(isValidHumanTraits(traits)).toBe(true);
      expect(traits.gender).toBe(gender);
    }
    expect(defaultHumanTraits("female")).not.toEqual(defaultHumanTraits("male"));
  });

  it("rejects a missing, extra or unknown trait", () => {
    const good = defaultHumanTraits("female");
    expect(isValidHumanTraits(good)).toBe(true);
    expect(isValidHumanTraits({ ...good, hair: "mohawk" })).toBe(false);
    expect(isValidHumanTraits({ ...good, extra: "x" })).toBe(false);
    const { brows: _brows, ...missing } = good;
    expect(isValidHumanTraits(missing)).toBe(false);
    expect(isValidHumanTraits(null)).toBe(false);
    expect(isValidHumanTraits("short")).toBe(false);
  });

  it("round-trips through its code", () => {
    const random = createRandom(7);
    for (let i = 0; i < 200; i += 1) {
      const traits = randomHumanTraits(random);
      expect(isValidHumanTraits(traits)).toBe(true);
      expect(decodeHumanTraits(encodeHumanTraits(traits))).toEqual(traits);
    }
  });

  it("gives every combination its own code", () => {
    // Walk a spread of combinations and check that no two share a code.
    const random = createRandom(11);
    const seen = new Map<string, string>();
    for (let i = 0; i < 3000; i += 1) {
      const traits = randomHumanTraits(random);
      const code = encodeHumanTraits(traits);
      const key = JSON.stringify(traits);
      expect(seen.get(code) ?? key).toBe(key);
      seen.set(code, key);
    }
  });

  it("refuses codes that are malformed or out of range", () => {
    expect(decodeHumanTraits("")).toBeNull();
    expect(decodeHumanTraits("1.2.3")).toBeNull();
    expect(decodeHumanTraits("99.0.0.0.0.0.0.0.0.0")).toBeNull();
    expect(decodeHumanTraits("a.0.0.0.0.0.0.0.0.0")).toBeNull();
    expect(decodeHumanTraits("0.0.0.0.0.0.0.0.0.0")).not.toBeNull();
  });

  it("applies a look's hairstyle but keeps skin, hair colour, freckles and eyes", () => {
    const mine = {
      ...defaultHumanTraits("female"),
      skin: "tone-9",
      hairColor: "blue",
      freckles: "heavy",
      eyes: "monolid",
    } as const;
    const after = applyLook(mine, "male");
    expect(after.gender).toBe("male");
    expect(after.hair).toBe(defaultHumanTraits("male").hair);
    expect([after.skin, after.hairColor, after.freckles, after.eyes]).toEqual([
      "tone-9",
      "blue",
      "heavy",
      "monolid",
    ]);
    expect(isValidHumanTraits(after)).toBe(true);
  });

  it("starts with facial hair the colour of the hair on the head", () => {
    for (const gender of HUMAN_TRAITS.gender) {
      expect(defaultHumanTraits(gender).facialHairColor).toBe("match");
    }
  });

  it("changes nothing when the same look is chosen again", () => {
    const start = defaultHumanTraits("non-binary");
    expect(applyLook(start, "non-binary")).toEqual(start);
  });
});
