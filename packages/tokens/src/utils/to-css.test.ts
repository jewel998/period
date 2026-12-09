import { describe, expect, it } from "vitest";

import { resolveTheme } from "./resolve.ts";
import { themeToCss, themeToVars } from "./to-css.ts";

describe("css output", () => {
  it("emits only the brand scale when the default solid step is fine", () => {
    const css = themeToCss(resolveTheme({ id: "ocean", name: "Ocean", seed: "#0b7fab" }));
    expect(css).toContain('[data-theme="ocean"] {');
    expect(css).toContain("--color-brand-600:");
    expect(css).not.toContain("--color-bg-brand-solid");
    expect(css).not.toContain(".dark-mode");
  });

  it("overrides the solid step in both modes when 600 is too light for white text", () => {
    const theme = resolveTheme({
      id: "lemon",
      name: "Lemon",
      steps: {
        "50": "#fffbe0",
        "100": "#fff7b8",
        "200": "#fff08a",
        "300": "#fbe95a",
        "400": "#f2dc2a",
        "500": "#e0c80f",
        "600": "#f5e642",
        "700": "#7a6b00",
        "800": "#6b5d00",
        "900": "#4d4300",
        "950": "#302a00",
      },
    });
    expect(theme.solid).toBe("700");
    expect(themeToVars(theme, "light")["--color-bg-brand-solid"]).toBe("var(--color-brand-700)");
    expect(themeToVars(theme, "dark")["--color-bg-brand-solid_hover"]).toBe(
      "var(--color-brand-600)",
    );
    expect(themeToCss(theme)).toContain('[data-theme="lemon"].dark-mode');
  });
});
