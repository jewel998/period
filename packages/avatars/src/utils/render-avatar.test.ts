import { AVATAR_CHARACTERS, HUMAN_TRAITS, MOOD_CATEGORIES } from "@period/core/constants/avatars";
import type { Avatar, HumanTraits } from "@period/core/types/profile";
import { defaultHumanTraits, randomHumanTraits } from "@period/core/utils/profile/human-traits";
import { createRandom } from "@period/core/utils/simulate/persona";
import { describe, expect, it } from "vitest";

import { CATEGORY_EXPRESSION, TAG_EXPRESSION } from "../constants/expressions.ts";
import { HAIR_HEX, SKIN, SKIN_HEX } from "../constants/human-palette.ts";
import type { AvatarFocus } from "../types/avatar-focus.ts";
import type { Expression } from "../types/expression.ts";
import { EYE_SHAPES } from "./human/eyes.ts";
import { FRECKLE_AREAS, freckleNodes } from "./human/freckles.ts";
import { EYE_XS, EYE_Y } from "./human/geometry.ts";
import { renderHumanAvatar } from "./human/render-human.ts";
import { renderAvatar, renderAvatarToString } from "./render-avatar.ts";
import { toSvgString } from "./svg/to-svg-string.ts";

const base: HumanTraits = {
  hair: "short",
  hairColor: "brown",
  skin: "tone-5",
  gender: "female",
  freckles: "none",
  eyes: "round",
  eyeColor: "brown",
  brows: "straight",
  facialHair: "none",
  facialHairColor: "match",
};
const svg = (
  traits: HumanTraits,
  mood: (typeof MOOD_CATEGORIES)[number] = "happy",
  focus: AvatarFocus = "full",
) => toSvgString(renderHumanAvatar(traits, CATEGORY_EXPRESSION[mood], focus));
const expressions = [...Object.values(TAG_EXPRESSION), ...Object.values(CATEGORY_EXPRESSION)];

describe("toSvgString", () => {
  it("escapes every attribute value", () => {
    const text = toSvgString({ tag: "path", attrs: { d: "M0 0", title: `a"b<c>&'d` } });
    expect(text).toBe('<path d="M0 0" title="a&quot;b&lt;c&gt;&amp;&#39;d"/>');
  });

  it("rounds numbers to two decimals and refuses ones that are not finite", () => {
    expect(toSvgString({ tag: "circle", attrs: { cx: 1.23456, cy: 2, r: 3.005 } })).toMatch(
      /cx="1.23" cy="2" r="3(\.01|)"/,
    );
    expect(() => toSvgString({ tag: "circle", attrs: { r: Number.NaN } })).toThrow(RangeError);
    expect(() => toSvgString({ tag: "circle", attrs: { r: Number.POSITIVE_INFINITY } })).toThrow(
      RangeError,
    );
  });
});

describe("the built human face", () => {
  it("is the same every time for the same traits and mood", () => {
    expect(svg(base)).toBe(svg({ ...base }));
  });

  it("draws every value of every trait, in every mood, without error", () => {
    for (const key of Object.keys(HUMAN_TRAITS) as (keyof HumanTraits)[]) {
      for (const value of HUMAN_TRAITS[key]) {
        for (const mood of MOOD_CATEGORIES) {
          const text = svg({ ...base, [key]: value }, mood);
          expect(text.startsWith("<svg ")).toBe(true);
          expect(text.endsWith("</svg>")).toBe(true);
        }
      }
    }
  });

  it("changes the drawing when any one trait changes, except gender", () => {
    for (const key of Object.keys(HUMAN_TRAITS) as (keyof HumanTraits)[]) {
      // Gender draws nothing, and facial hair colour only shows with facial hair (tested below).
      if (key === "gender" || key === "facialHairColor") continue;
      const drawings = HUMAN_TRAITS[key].map((value) => svg({ ...base, [key]: value }));
      expect(new Set(drawings).size, `trait ${key}`).toBe(HUMAN_TRAITS[key].length);
    }
  });

  it("draws the same face for every gender, which only sets a starting hairstyle", () => {
    const drawings = HUMAN_TRAITS.gender.map((gender) => svg({ ...base, gender }));
    expect(new Set(drawings).size).toBe(1);
  });

  it("draws facial hair in the head hair colour unless it has a colour of its own", () => {
    const bearded = { ...base, facialHair: "beard" as const, hairColor: "blue" as const };
    const matched = svg(bearded);
    expect(matched).toBe(svg({ ...bearded, facialHairColor: "blue" }));
    const others = HUMAN_TRAITS.hairColor.filter((color) => color !== "blue");
    const drawings = others.map((facialHairColor) => svg({ ...bearded, facialHairColor }));
    expect(new Set([matched, ...drawings]).size).toBe(HUMAN_TRAITS.hairColor.length);
  });

  it("ignores the facial hair colour when there is no facial hair", () => {
    expect(svg({ ...base, facialHairColor: "red" })).toBe(svg(base));
  });

  it("changes the drawing with the mood", () => {
    const drawings = MOOD_CATEGORIES.map((mood) => svg(base, mood));
    expect(new Set(drawings).size).toBe(MOOD_CATEGORIES.length);
  });

  it("draws every emotion tag differently", () => {
    const drawings = Object.values(TAG_EXPRESSION).map((expression) =>
      toSvgString(renderHumanAvatar(base, expression)),
    );
    expect(new Set(drawings).size).toBe(Object.keys(TAG_EXPRESSION).length);
  });

  it("makes a new mood from the parts alone, with no new drawing code", () => {
    const cramps: Expression = {
      eyes: "squint",
      brows: "worried",
      mouth: "wavy",
      blush: 0.5,
      extras: ["sweat"],
    };
    const text = toSvgString(renderHumanAvatar(base, cramps));
    expect(text.startsWith("<svg ")).toBe(true);
    expect(text).not.toBe(svg(base, "calm"));
  });

  it("keeps the face shape and hair when only the mood changes", () => {
    const happy = svg(base, "happy");
    const low = svg(base, "low");
    const hair = HAIR_HEX[base.hairColor];
    const skin = SKIN_HEX[base.skin];
    for (const text of [happy, low]) {
      expect(text).toContain(`fill="${hair}"`);
      expect(text).toContain(`fill="${skin}"`);
    }
  });

  it("hides a dyed hair colour on a bald head, because brows are never dyed", () => {
    const bald = { ...base, hair: "bald" as const };
    expect(svg({ ...bald, hairColor: "blue" })).toBe(svg({ ...bald, hairColor: "green" }));
    expect(svg({ ...bald, hairColor: "blonde" })).not.toBe(svg({ ...bald, hairColor: "grey" }));
  });

  it("draws each eye shape differently from every other, in every expression", () => {
    for (const expression of expressions) {
      const drawn = HUMAN_TRAITS.eyes.map((eyes) =>
        toSvgString(renderHumanAvatar({ ...base, eyes }, expression, "eyes")),
      );
      expect(new Set(drawn).size).toBe(HUMAN_TRAITS.eyes.length);
    }
  });

  it("crops to a feature without changing the drawing inside", () => {
    const full = svg(base);
    const eyes = svg(base, "happy", "eyes");
    expect(eyes).not.toContain('viewBox="0 0 100 100"');
    expect(eyes.replace(/viewBox="[^"]*"/, "")).toBe(full.replace(/viewBox="[^"]*"/, ""));
  });

  it("keeps every freckle on the cheeks or the nose, clear of the eyes", () => {
    for (const level of ["light", "heavy"] as const) {
      for (const dot of freckleNodes(level, SKIN["tone-3"].base)) {
        const { cx, cy, r } = dot.attrs as { cx: number; cy: number; r: number };
        const inside = FRECKLE_AREAS.some(
          (area) =>
            ((cx - area.x) / (area.rx + r)) ** 2 + ((cy - area.y) / (area.ry + r)) ** 2 <= 1.0001,
        );
        expect(inside, `${level} freckle at ${cx}, ${cy}`).toBe(true);
        for (const eye of Object.values(EYE_SHAPES)) {
          for (const eyeX of EYE_XS) {
            const apart = ((cx - eyeX) / (eye.rx + r)) ** 2 + ((cy - EYE_Y) / (eye.ry + r)) ** 2;
            expect(apart, `${level} freckle at ${cx}, ${cy}`).toBeGreaterThan(1);
          }
        }
      }
    }
  });

  it("has no frame: the background is a plain tint, not an outline", () => {
    const background = renderHumanAvatar(base, CATEGORY_EXPRESSION.calm).children?.[0];
    expect(background?.tag).toBe("rect");
    expect(background?.attrs).not.toHaveProperty("stroke");
  });

  it("never writes NaN, undefined or Infinity, over thousands of random faces and moods", () => {
    const random = createRandom(31);
    for (let i = 0; i < 3000; i += 1) {
      const mood = MOOD_CATEGORIES[i % MOOD_CATEGORIES.length]!;
      const text = svg(randomHumanTraits(random), mood);
      expect(text).not.toMatch(/NaN|undefined|Infinity|null/);
      expect(text.split("<").length).toBe(text.split(">").length);
    }
  });

  it("gives each look its own starting face", () => {
    const looks = HUMAN_TRAITS.gender.map((g) => svg(defaultHumanTraits(g)));
    expect(new Set(looks).size).toBe(3);
  });

  it("is fast enough to draw a screen of faces at once", () => {
    const random = createRandom(5);
    const faces = Array.from({ length: 2000 }, () => randomHumanTraits(random));
    const started = performance.now();
    for (const traits of faces) toSvgString(renderHumanAvatar(traits, CATEGORY_EXPRESSION.happy));
    const perFace = (performance.now() - started) / faces.length;
    expect(perFace).toBeLessThan(3); // milliseconds, with a wide margin
  });
});

const luma = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe("palettes", () => {
  it("cover every skin tone and hair colour with a valid hex colour", () => {
    for (const id of HUMAN_TRAITS.skin) expect(SKIN_HEX[id]).toMatch(/^#[0-9a-f]{6}$/);
    for (const id of HUMAN_TRAITS.hairColor) expect(HAIR_HEX[id]).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("orders skin tones from light to deep", () => {
    const values = HUMAN_TRAITS.skin.map((id) => luma(SKIN_HEX[id]));
    expect(values).toEqual(values.toSorted((a, b) => b - a));
  });
});

describe("preset characters", () => {
  it("draw every character in every mood, each different", () => {
    const seen = new Set<string>();
    for (const cls of ["animal"] as const) {
      for (const character of AVATAR_CHARACTERS[cls]) {
        for (const mood of MOOD_CATEGORIES) {
          seen.add(renderAvatarToString({ class: cls, character } as Avatar, mood));
        }
      }
    }
    expect(seen.size).toBe(6 * 5);
  });

  it("falls back to a plain drawing for an unknown character instead of throwing", () => {
    const odd = { class: "animal", character: "dragon" } as never;
    expect(renderAvatarToString(odd, "calm")).toMatch(/^<svg /);
  });
});

describe("renderAvatar", () => {
  it("uses the calm drawing when there is no mood", () => {
    const avatar: Avatar = { class: "human", traits: base };
    expect(toSvgString(renderAvatar(avatar, null))).toBe(toSvgString(renderAvatar(avatar, "calm")));
  });

  it("is a 100 by 100 drawing with no script or external reference", () => {
    const text = renderAvatarToString({ class: "human", traits: base }, "happy");
    expect(text).toContain('viewBox="0 0 100 100"');
    expect(text).not.toMatch(/<script|href=|url\(|on[a-z]+=/i);
  });
});
