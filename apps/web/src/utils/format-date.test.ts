import { describe, expect, it } from "vitest";

import { formatCivilDate, formatCivilRange } from "./format-date.ts";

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

describe("formatCivilRange", () => {
  it("writes one short range, and one date when both are the same day", () => {
    expect(formatCivilRange("2026-12-28", "2026-12-30", "en")).toMatch(/Dec\s*28\s*[–-]\s*30/);
    expect(formatCivilRange("2026-12-30", "2027-01-02", "en")).toMatch(/Dec\s*30.*Jan\s*2/);
    expect(formatCivilRange("2026-12-28", "2026-12-28", "en")).toBe("Dec 28");
  });
});

describe("formatCivilDate, short", () => {
  it("uses the short month name", () => {
    expect(formatCivilDate("2026-10-06", "en", { short: true })).toBe("Oct 6");
    expect(formatCivilDate("2026-10-06", "en")).toBe("October 6");
  });
});

describe("formatCivilRange across a year end", () => {
  it("does not add the years", () => {
    expect(formatCivilRange("2026-12-27", "2027-01-01", "en")).toBe("Dec 27 – Jan 1");
  });
});
