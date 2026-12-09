import { describe, expect, it } from "vitest";

import { dateFromParts, daysInMonth } from "./date-parts.ts";

describe("daysInMonth", () => {
  it("knows leap years", () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
    expect(daysInMonth(1900, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
  });

  it("knows the long and short months", () => {
    expect(daysInMonth(2026, 1)).toBe(31);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 12)).toBe(31);
  });
});

describe("dateFromParts", () => {
  it("builds a civil date with zero padding", () => {
    expect(dateFromParts({ day: "5", month: "3", year: "1994" })).toBe("1994-03-05");
  });

  it("is null until every part is chosen", () => {
    expect(dateFromParts({ day: "", month: "3", year: "1994" })).toBeNull();
    expect(dateFromParts({ day: "5", month: "", year: "1994" })).toBeNull();
    expect(dateFromParts({ day: "5", month: "3", year: "" })).toBeNull();
  });

  it("is null for a day that does not exist", () => {
    expect(dateFromParts({ day: "31", month: "2", year: "1994" })).toBeNull();
    expect(dateFromParts({ day: "29", month: "2", year: "1995" })).toBeNull();
    expect(dateFromParts({ day: "29", month: "2", year: "1996" })).toBe("1996-02-29");
  });
});
