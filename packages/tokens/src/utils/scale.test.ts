import { describe, expect, it } from "vitest";

import { oklchToHex } from "./color.ts";
import { resolveTheme } from "./resolve.ts";
import { generateScale } from "./scale.ts";
import { checkTheme } from "./validate.ts";

describe("generated scales", () => {
  it("pass the checks for every hue at several chroma levels", () => {
    const failures: string[] = [];
    for (let hue = 0; hue < 360; hue += 6) {
      for (const chroma of [0.02, 0.08, 0.14, 0.2]) {
        const seed = oklchToHex(0.54, chroma, hue);
        const theme = resolveTheme({ id: "probe", name: "Probe", seed });
        const issues = checkTheme(theme);
        if (issues.length > 0) failures.push(`h${hue} c${chroma}: ${issues.join("; ")}`);
      }
    }
    expect(failures).toEqual([]);
  });

  it("produces eleven steps", () => {
    expect(Object.keys(generateScale("#0b7fab"))).toHaveLength(11);
  });
});
