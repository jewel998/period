import { describe, expect, it } from "vitest";

import type { DayEntry } from "../../types/day-entry.ts";
import { hasNearbyPeriod, planPeriodDays } from "./plan-period-days.ts";

const dates = (plan: DayEntry[]) => plan.map((d) => d.date).toSorted();

describe("planPeriodDays", () => {
  it("writes only the day when there is nothing near it", () => {
    expect(planPeriodDays([], { date: "2026-12-10", flow: "medium" })).toEqual([
      { date: "2026-12-10", flow: "medium" },
    ]);
  });

  it("writes only the day when it has no flow, such as a correction", () => {
    const entry: DayEntry = { date: "2026-12-10", startOverride: "start" };
    expect(planPeriodDays([{ date: "2026-12-08", flow: "heavy" }], entry)).toEqual([entry]);
  });

  it("fills the days between a logged day and a new one, with the lighter flow", () => {
    const logged: DayEntry[] = [{ date: "2026-12-04", flow: "heavy" }];
    const plan = planPeriodDays(logged, { date: "2026-12-08", flow: "light" });
    expect(dates(plan)).toEqual(["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"]);
    expect(plan.filter((d) => d.date !== "2026-12-08").every((d) => d.flow === "light")).toBe(true);
  });

  it("fills forwards too, when she logs an earlier day of the same period", () => {
    const logged: DayEntry[] = [{ date: "2026-12-08", flow: "medium" }];
    expect(dates(planPeriodDays(logged, { date: "2026-12-05", flow: "heavy" }))).toEqual([
      "2026-12-05",
      "2026-12-06",
      "2026-12-07",
    ]);
  });

  it("does not bridge days that are too far apart, which is a different period", () => {
    const logged: DayEntry[] = [{ date: "2026-11-10", flow: "heavy" }];
    expect(planPeriodDays(logged, { date: "2026-12-08", flow: "heavy" })).toHaveLength(1);
    const edge: DayEntry[] = [{ date: "2026-12-01", flow: "heavy" }];
    expect(planPeriodDays(edge, { date: "2026-12-08", flow: "heavy" })).toHaveLength(7);
    expect(planPeriodDays(edge, { date: "2026-12-09", flow: "heavy" })).toHaveLength(1);
  });

  it("does not bridge across a day she marked as the start of a new period", () => {
    const logged: DayEntry[] = [
      { date: "2026-12-01", flow: "heavy" },
      { date: "2026-12-05", flow: "medium", startOverride: "start" },
    ];
    expect(planPeriodDays(logged, { date: "2026-12-07", flow: "medium" })).toEqual([
      { date: "2026-12-07", flow: "medium" },
      { date: "2026-12-06", flow: "medium" },
    ]);
  });

  it("never changes a day that is already logged", () => {
    const logged: DayEntry[] = [
      { date: "2026-12-04", flow: "heavy" },
      { date: "2026-12-06", flow: "spotting" },
    ];
    const plan = planPeriodDays(logged, { date: "2026-12-08", flow: "medium" });
    expect(dates(plan)).toEqual(["2026-12-07", "2026-12-08"]);
  });

  it("logs a period she did not log as it happened, started some days ago", () => {
    const plan = planPeriodDays([], { date: "2026-12-10", flow: "medium" }, 3);
    expect(dates(plan)).toEqual(["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"]);
    expect(plan[0]).toEqual({ date: "2026-12-10", flow: "medium" });
  });

  it("keeps what is already logged on the days it goes back over", () => {
    const logged: DayEntry[] = [{ date: "2026-12-09", flow: "heavy" }];
    const plan = planPeriodDays(logged, { date: "2026-12-10", flow: "medium" }, 3);
    expect(dates(plan)).toEqual(["2026-12-07", "2026-12-08", "2026-12-10"]);
  });

  it("caps how far back it goes", () => {
    const plan = planPeriodDays([], { date: "2026-12-20", flow: "medium" }, 30);
    expect(plan).toHaveLength(8);
  });

  it("lets spotting that leads into a period be filled as spotting", () => {
    const logged: DayEntry[] = [{ date: "2026-12-04", flow: "spotting" }];
    const plan = planPeriodDays(logged, { date: "2026-12-07", flow: "heavy" });
    expect(plan.find((d) => d.date === "2026-12-05")?.flow).toBe("spotting");
  });
});

describe("hasNearbyPeriod", () => {
  const logged: DayEntry[] = [{ date: "2026-09-12", flow: "medium" }];

  it("is true for a day next to, or within a week of, a logged day of flow", () => {
    expect(hasNearbyPeriod(logged, "2026-09-13")).toBe(true);
    expect(hasNearbyPeriod(logged, "2026-09-19")).toBe(true);
    expect(hasNearbyPeriod(logged, "2026-09-05")).toBe(true);
  });

  it("is false when nothing is close, for the day itself, and for days without flow", () => {
    expect(hasNearbyPeriod(logged, "2026-09-25")).toBe(false);
    expect(hasNearbyPeriod(logged, "2026-09-12")).toBe(false);
    expect(hasNearbyPeriod([{ date: "2026-09-12", startOverride: "start" }], "2026-09-13")).toBe(
      false,
    );
  });
});
