import { describe, expect, it } from "vitest";

import { formatCivilDate } from "./format-date.ts";

describe("formatCivilDate", () => {
  it("writes the date for the language", () => {
    expect(formatCivilDate("2026-12-09", "en-GB")).toBe("9 December");
    expect(formatCivilDate("2026-12-09", "en-US")).toBe("December 9");
    expect(formatCivilDate("2026-12-09", "fr")).toBe("9 décembre");
  });

  it("can add the weekday and the year", () => {
    expect(formatCivilDate("2026-12-09", "en-GB", { weekday: true })).toBe("Wednesday 9 December");
    expect(formatCivilDate("2026-12-09", "en-GB", { year: true })).toBe("9 December 2026");
  });

  it("is the same whatever the device's zone, even at the edges of the year", () => {
    expect(formatCivilDate("2026-01-01", "en-GB")).toBe("1 January");
    expect(formatCivilDate("2026-12-31", "en-GB")).toBe("31 December");
    expect(formatCivilDate("2028-02-29", "en-GB", { year: true })).toBe("29 February 2028");
  });
});
