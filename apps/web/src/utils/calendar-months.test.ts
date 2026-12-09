import { describe, expect, it } from "vitest";

import { calendarMonths } from "./calendar-months.ts";

describe("calendarMonths", () => {
  it("runs from twelve months back to three ahead, across a year end", () => {
    const months = calendarMonths("2026-12-09");
    expect(months).toHaveLength(16);
    expect(months[0]).toBe("2025-12");
    expect(months.at(-1)).toBe("2027-03");
    expect(months).toContain("2026-12");
  });

  it("is in order and has no gaps in January", () => {
    const months = calendarMonths("2026-01-15");
    expect(months[0]).toBe("2025-01");
    expect(months.at(-1)).toBe("2026-04");
    expect(months).toEqual(months.toSorted());
  });
});
