import { describe, expect, it } from "vitest";

import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays, diffDays } from "../date/local-date.ts";
import { calendarDayState, type CalendarDayState } from "./calendar-day.ts";
import { defaultProfile } from "./default-profile.ts";
import { predictNext } from "./predict-next.ts";

function startsFrom(lengths: number[], first = "2024-01-01"): StartRecord[] {
  const out: StartRecord[] = [{ date: first, periodDays: 5 }];
  for (const length of lengths) {
    out.push({ date: addDays(out.at(-1)!.date, length), periodDays: 5 });
  }
  return out;
}

function calendar(lengths: number[]) {
  const starts = startsFrom(lengths);
  const today = addDays(starts.at(-1)!.date, 1);
  const forecast = predictNext({ starts, notes: {}, profile: defaultProfile(), today });
  const stateOf = (date: LocalDate) => calendarDayState(date, starts, forecast);
  /** The days in the six months after today that have each state. */
  const counts = (from: number, to: number) => {
    const found = new Map<CalendarDayState, number>();
    for (let i = from; i <= to; i += 1) {
      const state = stateOf(addDays(today, i));
      found.set(state, (found.get(state) ?? 0) + 1);
    }
    return found;
  };
  return { starts, today, forecast, stateOf, counts };
}

describe("the calendar's days", () => {
  it("draws the next period as three bands, the darkest at the median start", () => {
    const { forecast, stateOf } = calendar([28, 28, 29, 28, 27, 28]);
    const next = forecast.nextStarts[0]!;
    expect(stateOf(next.median)).toBe("likely-period");
    expect(stateOf(next.possible.from)).not.toBe("none");
    expect(stateOf(next.possible.to)).not.toBe("none");
  });

  it("draws later periods too, for a regular cycle, in the same states", () => {
    const { forecast, stateOf } = calendar([28, 28, 28, 28, 28, 28]);
    const second = forecast.nextStarts[1]!;
    expect(stateOf(second.median)).toBe("likely-period");
    expect(stateOf(second.likely.from)).not.toBe("none");
  });

  it("leaves a far period undrawn once its chances are too spread to mean anything", () => {
    const { forecast, stateOf, today } = calendar([27, 29, 28, 30, 26, 28]);
    const far = forecast.nextStarts.at(-1)!;
    expect(diffDays(far.median, today)).toBeGreaterThan(120);
    expect(stateOf(far.median)).toBe("none");
  });

  it("never lets a far period's wide band cover a nearer period's darker days", () => {
    const { forecast, stateOf } = calendar([28, 30, 27, 29, 26, 28]);
    const next = forecast.nextStarts[0]!;
    for (let i = 0; i < forecast.period.expectedDays; i += 1) {
      expect(stateOf(addDays(next.median, i))).toBe("likely-period");
    }
  });

  it("does not shade a whole six months for a typical person", () => {
    const { counts } = calendar([27, 29, 28, 30, 26, 28]);
    const shaded = [...counts(0, 183)].filter(([state]) => state !== "none");
    const total = shaded.reduce((sum, [, n]) => sum + n, 0);
    expect(total).toBeGreaterThan(10);
    expect(total).toBeLessThan(183 * 0.6);
  });

  it("draws nothing for a paused forecast", () => {
    const starts = startsFrom([28, 28, 28]);
    const today = addDays(starts.at(-1)!.date, 1);
    const forecast = predictNext({
      starts,
      notes: {},
      profile: { ...defaultProfile(), mode: "pregnant" },
      today,
    });
    expect(calendarDayState(addDays(today, 27), starts, forecast)).toBe("none");
  });
});
