import { describe, expect, it } from "vitest";

import { checkTheme } from "../utils/validate.ts";
import { loadThemes } from "./load-themes.ts";

describe("built-in themes", () => {
  const themes = loadThemes();

  it("ships the six palettes", () => {
    expect(themes.map((t) => t.id)).toEqual([
      "forest",
      "lavender",
      "mono",
      "ocean",
      "rose",
      "sunset",
    ]);
  });

  it.each(themes.map((t) => [t.id, t] as const))("%s passes the contrast checks", (_id, theme) => {
    expect(checkTheme(theme)).toEqual([]);
  });
});
