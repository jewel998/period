import { describe, expect, it } from "vitest";

import {
  hasSharedCalendar,
  lastSharedDate,
  sharedDayState,
  sharedWindows,
} from "./shared-calendar.ts";

const win = (start: string, end: string) => ({ start, end });

const views = {
  "period-window": {
    v: 1,
    cycles: [
      { likely: win("2026-12-20", "2026-12-24"), possible: win("2026-12-18", "2026-12-26") },
      { likely: win("2027-01-17", "2027-01-21"), possible: win("2027-01-13", "2027-01-25") },
    ],
    irregular: false,
  },
  "fertility-window": {
    v: 1,
    windows: [
      { ovulation: win("2026-12-31", "2027-01-02"), fertile: win("2026-12-28", "2027-01-01") },
    ],
    suppressed: false,
  },
};

describe("reading what was shared", () => {
  it("reads the periods and the fertile windows", () => {
    const shared = sharedWindows(views);
    expect(shared.periods).toHaveLength(2);
    expect(shared.fertile).toHaveLength(1);
    expect(shared.irregular).toBe(false);
    expect(shared.fertileHidden).toBe(false);
    expect(hasSharedCalendar(shared)).toBe(true);
  });

  it("gives each day the state it has on her own calendar, the most certain first", () => {
    const shared = sharedWindows(views);
    expect(sharedDayState("2026-12-22", shared)).toBe("likely-period");
    expect(sharedDayState("2026-12-18", shared)).toBe("possible-period");
    expect(sharedDayState("2026-12-29", shared)).toBe("fertile-likely");
    expect(sharedDayState("2027-01-02", shared)).toBe("fertile-possible");
    expect(sharedDayState("2026-12-10", shared)).toBe("none");
    expect(sharedDayState("2027-01-19", shared)).toBe("likely-period");
  });

  it("finds the last day anything reaches", () => {
    expect(lastSharedDate(sharedWindows(views))).toBe("2027-01-25");
    expect(lastSharedDate(sharedWindows({}))).toBeNull();
  });

  it("shows the periods alone for someone who was not given the fertile days", () => {
    const shared = sharedWindows({ "period-window": views["period-window"] });
    expect(shared.fertile).toEqual([]);
    expect(sharedDayState("2026-12-29", shared)).toBe("none");
  });

  it("says the fertile days are hidden when cycles vary too much, and draws none", () => {
    const shared = sharedWindows({
      ...views,
      "fertility-window": { v: 1, windows: [], suppressed: true },
    });
    expect(shared.fertileHidden).toBe(true);
    expect(shared.fertile).toEqual([]);
  });

  it("carries the flag that cycles vary", () => {
    expect(
      sharedWindows({ "period-window": { ...views["period-window"], irregular: true } }).irregular,
    ).toBe(true);
  });
});

describe("a view from someone else's phone is checked before it is drawn", () => {
  it("leaves out a window that is not dates, runs backwards or is far too long", () => {
    const shared = sharedWindows({
      "period-window": {
        v: 1,
        cycles: [
          { likely: win("soon", "later"), possible: win("2026-12-18", "2026-12-26") },
          { likely: win("2026-12-24", "2026-12-20"), possible: win("2026-12-18", "2026-12-26") },
          { likely: win("2026-01-01", "2026-12-31"), possible: win("2026-01-01", "2026-12-31") },
          { likely: win("2026-02-30", "2026-03-01"), possible: win("2026-02-01", "2026-03-01") },
          { likely: win("2027-02-10", "2027-02-14"), possible: win("2027-02-08", "2027-02-16") },
          "nonsense",
          null,
        ],
      },
    });
    expect(shared.periods).toEqual([
      { likely: win("2027-02-10", "2027-02-14"), possible: win("2027-02-08", "2027-02-16") },
    ]);
  });

  it("ignores views that are not the shape the app writes, and reads at most seven windows", () => {
    expect(
      sharedWindows({ "period-window": { cycles: "x" }, "fertility-window": { windows: 5 } }),
    ).toEqual({
      periods: [],
      irregular: false,
      fertile: [],
      fertileHidden: false,
    });
    const many = Array.from({ length: 20 }, (_, i) => ({
      likely: win(`2027-0${(i % 9) + 1}-10`, `2027-0${(i % 9) + 1}-12`),
      possible: win(`2027-0${(i % 9) + 1}-08`, `2027-0${(i % 9) + 1}-14`),
    }));
    expect(sharedWindows({ "period-window": { cycles: many } }).periods).toHaveLength(7);
  });
});
