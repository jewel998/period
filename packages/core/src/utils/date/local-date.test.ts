import { describe, expect, it } from "vitest";

import { addDays, diffDays, fromEpochDay, isLocalDate, toEpochDay, todayIn } from "./local-date.ts";

describe("local dates", () => {
  it("round-trips every day across leap years and century boundaries", () => {
    for (let day = toEpochDay("1999-12-25"); day <= toEpochDay("2101-03-05"); day += 1) {
      expect(toEpochDay(fromEpochDay(day))).toBe(day);
    }
  });

  it("adds days across month, year and leap-day boundaries", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2023-02-28", 1)).toBe("2023-03-01");
    expect(addDays("2024-12-31", 1)).toBe("2025-01-01");
    expect(addDays("2024-03-01", -1)).toBe("2024-02-29");
  });

  it("measures differences without drift from daylight saving", () => {
    expect(diffDays("2024-03-31", "2024-03-30")).toBe(1);
    expect(diffDays("2024-11-04", "2024-11-02")).toBe(2);
    expect(diffDays("2025-01-01", "2024-01-01")).toBe(366);
  });

  it("rejects dates that are not real", () => {
    expect(isLocalDate("2024-02-30")).toBe(false);
    expect(isLocalDate("2024-2-3")).toBe(false);
    expect(isLocalDate("2024-02-29")).toBe(true);
  });

  it("gives today's date in the requested zone", () => {
    const instant = new Date("2024-06-30T23:30:00Z");
    expect(todayIn("Pacific/Auckland", instant)).toBe("2024-07-01");
    expect(todayIn("America/Los_Angeles", instant)).toBe("2024-06-30");
    expect(todayIn("Pacific/Kiritimati", instant)).toBe("2024-07-01");
  });

  it("gives the right civil date at awkward offsets and around daylight saving", () => {
    // Lord Howe has a 30-minute daylight saving shift, Kathmandu is +5:45, Apia skipped 30 Dec 2011.
    expect(todayIn("Australia/Lord_Howe", new Date("2024-01-14T12:59:00Z"))).toBe("2024-01-14");
    expect(todayIn("Australia/Lord_Howe", new Date("2024-01-14T13:00:00Z"))).toBe("2024-01-15");
    expect(todayIn("Asia/Kathmandu", new Date("2024-06-30T18:14:00Z"))).toBe("2024-06-30");
    expect(todayIn("Asia/Kathmandu", new Date("2024-06-30T18:15:00Z"))).toBe("2024-07-01");
    expect(todayIn("Pacific/Apia", new Date("2011-12-30T09:59:00Z"))).toBe("2011-12-29");
    expect(todayIn("Pacific/Apia", new Date("2011-12-30T10:00:00Z"))).toBe("2011-12-31");
    expect(todayIn("Europe/London", new Date("2024-03-31T00:30:00Z"))).toBe("2024-03-31");
  });
});
