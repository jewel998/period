import { describe, expect, it } from "vitest";

import { DEFAULT_LUTEAL_DAYS } from "../../constants/cycle-limits.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import { defaultProfile } from "../cycle/default-profile.ts";
import { predictNext } from "../cycle/predict-next.ts";
import { addDays } from "../date/local-date.ts";
import { historicalMoodPhase, moodPhaseOn, phaseAtDayIndex } from "./mood-phase.ts";

const profile: Pick<CycleProfile, "period" | "lutealDays"> = {
  period: { shortest: 3, usual: 5, longest: 8 },
  lutealDays: null,
};

// 28-day cycle, 5-day period, default 12-day luteal phase: ovulation at index 16 (28 - 12),
// fertile window 11 to 16 (5 days before, plus ovulation day), late luteal the last 5 days.
const at = (dayIndex: number) => phaseAtDayIndex(dayIndex, 28, 5, DEFAULT_LUTEAL_DAYS);

describe("phaseAtDayIndex", () => {
  it("is menstrual for the period days", () => {
    expect(at(0)).toBe("menstrual");
    expect(at(4)).toBe("menstrual");
  });

  it("is follicular between the period and the fertile window", () => {
    expect(at(5)).toBe("follicular");
    expect(at(10)).toBe("follicular");
  });

  it("is fertile from 5 days before ovulation through ovulation day", () => {
    expect(at(11)).toBe("fertile");
    expect(at(16)).toBe("fertile");
  });

  it("is early luteal after ovulation, before the late-luteal window", () => {
    expect(at(17)).toBe("early-luteal");
    expect(at(22)).toBe("early-luteal");
  });

  it("is late luteal for the last 5 days, regardless of ovulation", () => {
    expect(at(23)).toBe("late-luteal");
    expect(at(27)).toBe("late-luteal");
  });

  it("gives late luteal priority over a fertile window that would otherwise overlap it", () => {
    // A short luteal phase pushes ovulation close to the end of the cycle.
    expect(phaseAtDayIndex(24, 28, 5, 3)).toBe("late-luteal");
  });
});

describe("historicalMoodPhase", () => {
  const starts: StartRecord[] = [
    { date: "2025-12-04", periodDays: 5 }, // older, completed cycle
    { date: "2026-01-01", periodDays: 5 }, // most recent, completed cycle
    { date: "2026-01-29", periodDays: 5 }, // open cycle starts here
  ];

  it("buckets a day in the most recent completed cycle, cycle index 0", () => {
    expect(historicalMoodPhase("2026-01-01", starts, profile)).toEqual({
      phase: "menstrual",
      cycleIndex: 0,
    });
    expect(historicalMoodPhase("2026-01-12", starts, profile)).toEqual({
      phase: "fertile",
      cycleIndex: 0,
    });
    expect(historicalMoodPhase("2026-01-24", starts, profile)).toEqual({
      phase: "late-luteal",
      cycleIndex: 0,
    });
  });

  it("buckets a day in an older completed cycle, with a higher cycle index", () => {
    expect(historicalMoodPhase("2025-12-10", starts, profile)).toEqual({
      phase: "follicular",
      cycleIndex: 1,
    });
  });

  it("is null before the first actual start", () => {
    expect(historicalMoodPhase("2025-11-01", starts, profile)).toBeNull();
  });

  it("is null in the open cycle since the last start, where the next start is not known", () => {
    expect(historicalMoodPhase("2026-01-29", starts, profile)).toBeNull();
    expect(historicalMoodPhase("2026-02-10", starts, profile)).toBeNull();
  });

  it("is deterministic", () => {
    expect(historicalMoodPhase("2026-01-12", starts, profile)).toEqual(
      historicalMoodPhase("2026-01-12", starts, profile),
    );
  });
});

describe("moodPhaseOn", () => {
  const starts: StartRecord[] = [
    { date: "2025-12-04", periodDays: 5 },
    { date: "2026-01-01", periodDays: 5 },
  ];

  function forecastFor(lastDate: string) {
    const cycleProfile: CycleProfile = {
      ...defaultProfile(),
      cycle: { shortest: 24, usual: 28, longest: 32 },
      regularity: "regular",
    };
    return predictNext({ starts, notes: {}, profile: cycleProfile, today: lastDate });
  }

  it("matches the historical lookup for a day before the last actual start", () => {
    const forecast = forecastFor("2026-01-05");
    expect(moodPhaseOn("2025-12-10", starts, forecast, profile)).toBe(
      historicalMoodPhase("2025-12-10", starts, profile)?.phase,
    );
  });

  it("reads the open cycle from the forecast's median next start and ovulation", () => {
    const last = starts.at(-1)!.date;
    const today = addDays(last, 20);
    const forecast = forecastFor(today);
    expect(moodPhaseOn(addDays(last, 2), starts, forecast, profile)).toBe("menstrual");
    expect(moodPhaseOn(addDays(last, 7), starts, forecast, profile)).toBe("follicular");
    expect(moodPhaseOn(addDays(last, 14), starts, forecast, profile)).toBe("fertile");
    expect(moodPhaseOn(addDays(last, 20), starts, forecast, profile)).toBe("early-luteal");
    expect(moodPhaseOn(addDays(last, 25), starts, forecast, profile)).toBe("late-luteal");
  });

  it("reads a cycle running past the median next start as late luteal, not a crash or a guess past it", () => {
    const last = starts.at(-1)!.date;
    const today = addDays(last, 30);
    const forecast = forecastFor(today);
    expect(moodPhaseOn(today, starts, forecast, profile)).toBe("late-luteal");
  });

  it("is null with no starts at all", () => {
    const forecast = forecastFor("2026-01-01");
    expect(moodPhaseOn("2026-01-01", [], forecast, profile)).toBeNull();
  });
});
