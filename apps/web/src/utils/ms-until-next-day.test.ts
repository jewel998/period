import { describe, expect, it } from "vitest";

import { msUntilNextDay } from "./ms-until-next-day.ts";

const HOUR = 3_600_000;

describe("msUntilNextDay", () => {
  it("is a full day at local midnight and one second at 23:59:59", () => {
    expect(msUntilNextDay("UTC", new Date("2026-12-09T00:00:00Z"))).toBe(24 * HOUR);
    expect(msUntilNextDay("UTC", new Date("2026-12-09T23:59:59Z"))).toBe(1000);
  });

  it("reads the clock in the zone, including half-hour and extreme offsets", () => {
    const instant = new Date("2026-12-09T12:00:00Z");
    expect(msUntilNextDay("Asia/Kolkata", instant)).toBe(6.5 * HOUR); // 17:30 there
    expect(msUntilNextDay("Pacific/Kiritimati", instant)).toBe(22 * HOUR); // 02:00 there, the next day
    expect(msUntilNextDay("Pacific/Pago_Pago", instant)).toBe(23 * HOUR); // 01:00 there, the day before
  });

  it("subtracts the milliseconds already passed in the second", () => {
    expect(msUntilNextDay("UTC", new Date("2026-12-09T23:59:59.250Z"))).toBe(750);
  });
});
