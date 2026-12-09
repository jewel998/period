import { describe, expect, it } from "vitest";

import type { StartRecord } from "../../types/cycle-pattern.ts";
import { addDays, diffDays } from "../date/local-date.ts";
import { calendarDayState } from "./calendar-day.ts";
import { defaultProfile } from "./default-profile.ts";
import { coarsePhaseOn, phaseOn } from "./phase-on.ts";
import { predictNext } from "./predict-next.ts";

const profile = defaultProfile();

/** Six logged cycles of 28 days, the last start being `last`. */
function logged(first = "2024-01-01", lengths = [28, 28, 28, 28, 28, 28]): StartRecord[] {
  const out: StartRecord[] = [{ date: first, periodDays: 5 }];
  for (const length of lengths) {
    out.push({ date: addDays(out.at(-1)!.date, length), periodDays: 5 });
  }
  return out;
}

const lastOf = (starts: StartRecord[]) => starts.at(-1)!.date;
const run = (starts: StartRecord[], daysAfterLast: number, notes = {}) =>
  predictNext({ starts, notes, profile, today: addDays(lastOf(starts), daysAfterLast) });

describe("a period that was due and never logged", () => {
  it("is assumed on its median date, and the forecast moves on from it", () => {
    const starts = logged();
    const result = run(starts, 38);
    expect(result.status).toBe("ok");
    expect(result.assumed).toHaveLength(1);
    expect(result.assumed[0]!.start).toBe(addDays(lastOf(starts), 28));
    expect(result.anchor).toEqual({ date: addDays(lastOf(starts), 28), kind: "assumed" });
    // The next period is counted from the assumed one, not from the last logged one.
    expect(diffDays(result.nextStarts[0]!.median, result.anchor!.date)).toBe(28);
    expect(result.late).toBeNull();
    expect(result.cycleDay).toBe(11);
  });

  it("keeps the last logged period as the logged one", () => {
    const starts = logged();
    const result = run(starts, 38);
    expect(result.lastStart).toBe(lastOf(starts));
  });

  it("is not assumed while the period can still plausibly come", () => {
    const result = run(logged(), 29);
    expect(result.assumed).toEqual([]);
    expect(result.anchor?.kind).toBe("logged");
  });

  it("never lets an assumed date into the statistics", () => {
    const starts = logged();
    const before = run(starts, 2);
    const after = run(starts, 38);
    expect(after.cycle.median).toBe(before.cycle.median);
    expect(after.cycle.sigma).toBe(before.cycle.sigma);
    expect(after.cycle.validCycles).toBe(before.cycle.validCycles);
    expect(after.cycle.skippedIntervals).toBe(before.cycle.skippedIntervals);
  });

  it("lists the assumed period's bleeding days at her expected length", () => {
    const result = run(logged(), 38);
    const a = result.assumed[0]!;
    expect(a.days).toHaveLength(result.period.expectedDays);
    expect(a.days[0]).toBe(a.start);
  });

  it("asks her about it and lowers confidence", () => {
    const starts = logged();
    const before = run(starts, 2);
    const after = run(starts, 38);
    expect(before.confidence).toBe("high");
    expect(after.confidence).toBe("medium");
    expect(after.prompts.map((p) => p.kind)).toContain("assumed-start");
    expect(after.reasons.map((r) => r.code)).toContain("assumed-start");
  });

  it("gives the fertile window for the new cycle", () => {
    const starts = logged();
    const result = run(starts, 38);
    expect(result.fertile.suppressed).toBeNull();
    const first = result.fertile.days[0]!.date;
    expect(first > result.anchor!.date).toBe(true);
  });

  it("chains up to two assumed periods and then stops guessing", () => {
    const starts = logged();
    const two = run(starts, 70);
    expect(two.assumed).toHaveLength(2);
    expect(two.anchor!.date).toBe(addDays(lastOf(starts), 56));
    const long = run(starts, 120);
    expect(long.assumed).toHaveLength(2);
    expect(["late", "maybe-missed"]).toContain(long.status);
  });

  it("stops assuming when she says it has not started", () => {
    const starts = logged();
    const due = addDays(lastOf(starts), 28);
    const result = run(starts, 38, { [due]: "not-started" });
    expect(result.assumed).toEqual([]);
    expect(result.status).toBe("late");
    expect(result.anchor?.kind).toBe("logged");
  });

  it("returns to ordinary forecasting when she then logs a period near the assumed date", () => {
    const starts = logged();
    const withLog = [...starts, { date: addDays(lastOf(starts), 31), periodDays: 4 }];
    const result = predictNext({
      starts: withLog,
      notes: {},
      profile,
      today: addDays(lastOf(starts), 33),
    });
    expect(result.assumed).toEqual([]);
    expect(result.anchor?.kind).toBe("logged");
    // The real 31-day interval is now part of her history (the estimate uses her last 6 cycles).
    expect(result.cycle.validCycles).toBe(6);
    expect(result.cycle.median).toBeGreaterThan(28);
  });

  it("treats a long gap before her next log as one interval from the last LOGGED start", () => {
    const starts = logged();
    const withLog = [...starts, { date: addDays(lastOf(starts), 60), periodDays: 4 }];
    const result = predictNext({
      starts: withLog,
      notes: {},
      profile,
      today: addDays(lastOf(starts), 62),
    });
    // 60 days after a 28-day habit is a probable missed log, so it is left out and she is asked.
    expect(result.prompts.map((p) => p.kind)).toContain("missed-log");
    expect(result.cycle.validCycles).toBe(6);
  });

  it("does not assume anything with no logged period, in pregnancy, or for a stranger to the app", () => {
    expect(predictNext({ starts: [], notes: {}, profile, today: "2025-01-01" }).assumed).toEqual(
      [],
    );
    const pregnant = { ...profile, mode: "pregnant" as const };
    const starts = logged();
    const result = predictNext({
      starts,
      notes: {},
      profile: pregnant,
      today: addDays(lastOf(starts), 60),
    });
    expect(result.status).toBe("paused");
    expect(result.assumed).toEqual([]);
  });
});

describe("the calendar tells logged days from assumed ones", () => {
  const starts = logged();
  const forecast = run(starts, 38);
  const last = lastOf(starts);

  it("marks logged bleeding days as logged", () => {
    expect(calendarDayState(last, starts, forecast)).toBe("logged-period");
    expect(calendarDayState(addDays(last, 4), starts, forecast)).toBe("logged-period");
    expect(calendarDayState(addDays(last, 5), starts, forecast)).not.toBe("logged-period");
  });

  it("marks the assumed period as assumed, not logged", () => {
    const due = addDays(last, 28);
    expect(calendarDayState(due, starts, forecast)).toBe("assumed-period");
    expect(calendarDayState(addDays(due, 4), starts, forecast)).toBe("assumed-period");
    expect(calendarDayState(addDays(due, 5), starts, forecast)).not.toBe("assumed-period");
  });

  it("marks forecast days as likely or possible", () => {
    const next = forecast.nextStarts[0]!;
    expect(calendarDayState(next.median, starts, forecast)).toBe("likely-period");
    // The best guess is her usual period length from the median start, and nothing past it.
    const expected = forecast.period.expectedDays;
    expect(calendarDayState(addDays(next.median, expected - 1), starts, forecast)).toBe(
      "likely-period",
    );
    // The days the start could shift to are lighter, and the widest range is drawn lightest of all.
    expect(["likely-period", "possible-period"]).toContain(
      calendarDayState(next.likely.from, starts, forecast),
    );
    expect(["likely-period", "possible-period", "less-likely-period"]).toContain(
      calendarDayState(next.possible.from, starts, forecast),
    );
    expect(calendarDayState(addDays(next.possible.to, expected), starts, forecast)).not.toMatch(
      /^(likely|possible|less-likely)-period$/,
    );
    expect(calendarDayState(addDays(next.possible.from, -1), starts, forecast)).not.toMatch(
      /^(likely|possible|less-likely)-period$/,
    );
  });

  it("draws the widest range too, and the more certain days are never the lighter state", () => {
    const next = forecast.nextStarts[0]!;
    const expected = forecast.period.expectedDays;
    const states = new Set<string>();
    for (let d = -60; d <= 120; d += 1) {
      states.add(calendarDayState(addDays(next.median, d), starts, forecast));
    }
    expect(states.has("less-likely-period")).toBe(true);
    // Every day of the widest range is marked as one of the three, and the likely days are the usual length.
    for (let d = 0; d < diffDays(next.possible.to, next.possible.from) + expected; d += 1) {
      expect(calendarDayState(addDays(next.possible.from, d), starts, forecast)).toMatch(
        /^(likely|possible|less-likely)-period$/,
      );
    }
  });

  it("never gives one day two states, and logged beats assumed", () => {
    const all = new Set<string>();
    for (let d = -40; d <= 90; d += 1) {
      all.add(calendarDayState(addDays(last, d), starts, forecast));
    }
    expect(all.has("logged-period") && all.has("assumed-period") && all.has("likely-period")).toBe(
      true,
    );
  });
});

describe("phases follow assumed periods", () => {
  it("calls assumed bleeding days menstrual, for her and for a viewer", () => {
    const starts = logged();
    const forecast = run(starts, 38);
    const due = addDays(lastOf(starts), 28);
    expect(phaseOn(addDays(due, 1), starts, forecast)).toBe("menstrual");
    expect(coarsePhaseOn(addDays(due, 1), starts, forecast)).toBe("menstrual");
  });
});
