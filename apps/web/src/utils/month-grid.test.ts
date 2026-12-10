import { describe, expect, it } from "vitest";

import { firstOfMonth, isoWeekday, lastOfMonth, monthWeeks, shiftMonth } from "./month-grid.ts";

describe("isoWeekday", () => {
  it("numbers Monday 1 to Sunday 7", () => {
    expect(isoWeekday("1970-01-01")).toBe(4); // a Thursday
    expect(isoWeekday("2026-12-07")).toBe(1); // a Monday
    expect(isoWeekday("2026-12-13")).toBe(7); // a Sunday
  });
});

describe("monthWeeks", () => {
  it("starts on the chosen weekday and fills the first week from the month before", () => {
    const [first] = monthWeeks(2026, 12, 1);
    expect(first?.[0]).toEqual({ date: "2026-11-30", inMonth: false });
    expect(first?.[1]).toEqual({ date: "2026-12-01", inMonth: true });
    const [sundayFirst] = monthWeeks(2026, 12, 7);
    expect(sundayFirst?.[0]).toEqual({ date: "2026-11-29", inMonth: false });
  });

  it("gives whole weeks that run on without a gap, and every day of the month once", () => {
    for (const month of [1, 2, 6, 12]) {
      for (const firstDay of [1, 6, 7]) {
        const days = monthWeeks(2026, month, firstDay).flat();
        expect(days.length % 7).toBe(0);
        const inMonth = days.filter((d) => d.inMonth).map((d) => d.date);
        expect(inMonth[0]).toBe(firstOfMonth(2026, month));
        expect(inMonth.at(-1)).toBe(lastOfMonth(2026, month));
        expect(new Set(days.map((d) => d.date)).size).toBe(days.length);
        expect(days.map((d) => d.date)).toEqual(days.map((d) => d.date).toSorted());
      }
    }
  });

  it("uses four weeks for a February that fits exactly, and handles leap years", () => {
    expect(monthWeeks(2027, 2, 1)).toHaveLength(4); // 1 Feb 2027 is a Monday, 28 days
    expect(lastOfMonth(2028, 2)).toBe("2028-02-29");
    expect(lastOfMonth(2027, 2)).toBe("2027-02-28");
  });
});

describe("shiftMonth", () => {
  it("moves across years in both directions", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftMonth(2026, 6, -18)).toEqual({ year: 2024, month: 12 });
    expect(shiftMonth(2026, 6, 0)).toEqual({ year: 2026, month: 6 });
  });
});
