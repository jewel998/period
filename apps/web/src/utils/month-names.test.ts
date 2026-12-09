import { describe, expect, it } from "vitest";

import { monthNames } from "./month-names.ts";

describe("monthNames", () => {
  it("returns twelve names starting with January", () => {
    const names = monthNames("en");
    expect(names).toHaveLength(12);
    expect(names[0]).toBe("January");
    expect(names[11]).toBe("December");
  });

  it("follows the language", () => {
    expect(monthNames("fr")[0]).toBe("janvier");
  });
});
