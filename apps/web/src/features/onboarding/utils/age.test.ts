import { describe, expect, it } from "vitest";

import { birthYearOptions, isAtLeastAge } from "./age.ts";

const today = { year: 2026, month: 12 };

describe("isAtLeastAge", () => {
  it("lets someone through once the 16th-birthday month is over", () => {
    expect(isAtLeastAge({ year: 2010, month: 11 }, today, 16)).toBe(true);
    expect(isAtLeastAge({ year: 2000, month: 1 }, today, 16)).toBe(true);
  });

  it("blocks anyone whose 16th-birthday month is the current month or later", () => {
    expect(isAtLeastAge({ year: 2010, month: 12 }, today, 16)).toBe(false);
    expect(isAtLeastAge({ year: 2011, month: 1 }, today, 16)).toBe(false);
    expect(isAtLeastAge({ year: 2026, month: 1 }, today, 16)).toBe(false);
  });

  it("lets the same person through the month after", () => {
    expect(isAtLeastAge({ year: 2010, month: 12 }, { year: 2027, month: 1 }, 16)).toBe(true);
  });

  it("never lets a 15-year-old through, whatever the month", () => {
    // Anyone born in 2011 is 15 for the whole of 2026, in every combination of months.
    const leaks: string[] = [];
    for (let born = 1; born <= 12; born++) {
      for (let now = 1; now <= 12; now++) {
        if (isAtLeastAge({ year: 2011, month: born }, { year: 2026, month: now }, 16)) {
          leaks.push(`born 2011-${born}, now 2026-${now}`);
        }
      }
    }
    expect(leaks).toEqual([]);
  });

  it("opens exactly the month after the 16th birthday month, for every month", () => {
    const wrong: string[] = [];
    for (let born = 1; born <= 12; born++) {
      for (let now = 1; now <= 12; now++) {
        const allowed = isAtLeastAge({ year: 2010, month: born }, { year: 2026, month: now }, 16);
        if (allowed !== now > born) wrong.push(`born 2010-${born}, now 2026-${now}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe("birthYearOptions", () => {
  it("starts at the current year and goes back 100 years", () => {
    const years = birthYearOptions(today);
    expect(years[0]).toBe(2026);
    expect(years.at(-1)).toBe(1926);
    expect(years).toHaveLength(101);
  });
});
