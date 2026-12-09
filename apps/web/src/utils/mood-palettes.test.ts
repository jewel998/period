import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import { DEFAULT_MOOD_THEMES, DEFAULT_THEME_ID, MONO_THEME_ID } from "@period/core/constants/theme";
import { loadThemes } from "@period/tokens/node/load-themes";
import { describe, expect, it } from "vitest";

describe("the palettes the app can choose", () => {
  const ids = loadThemes().map((theme) => theme.id);

  it("include the default palette and the discreet one", () => {
    expect(ids).toContain(DEFAULT_THEME_ID);
    expect(ids).toContain(MONO_THEME_ID);
  });

  it("give every mood a real palette that is not the discreet one", () => {
    for (const category of MOOD_CATEGORIES) {
      const id = DEFAULT_MOOD_THEMES[category];
      expect([category, ids.includes(id)]).toEqual([category, true]);
      expect(id).not.toBe(MONO_THEME_ID);
    }
  });

  it("give each mood its own palette, so a mood is told apart by its colour", () => {
    const used = MOOD_CATEGORIES.map((category) => DEFAULT_MOOD_THEMES[category]);
    expect(new Set(used).size).toBe(MOOD_CATEGORIES.length);
  });
});
