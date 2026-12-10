import { describe, expect, it } from "vitest";

import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import { addDays, diffDays } from "../date/local-date.ts";
import { classifyIntervals } from "./classify-intervals.ts";
import { defaultProfile } from "./default-profile.ts";
import { mergeStarts } from "./merge-starts.ts";
import { coarsePhaseOn, phaseOn } from "./phase-on.ts";
import { predictNext } from "./predict-next.ts";

const width = (r: { from: string; to: string }) => diffDays(r.to, r.from);

/** Starts from a list of cycle lengths, beginning on a fixed date. */
function startsFrom(lengths: number[], first = "2024-01-01"): StartRecord[] {
  const out: StartRecord[] = [{ date: first, periodDays: 5 }];
  for (const length of lengths) {
    out.push({ date: addDays(out.at(-1)!.date, length), periodDays: 5 });
  }
  return out;
}

const profile = (patch: Partial<CycleProfile> = {}): CycleProfile => ({
  ...defaultProfile(),
  ...patch,
});

function forecast(
  lengths: number[],
  dayInCycle = 2,
  patch: Partial<CycleProfile> = {},
  notes = {},
) {
  const starts = startsFrom(lengths);
  const today = addDays(starts.at(-1)!.date, dayInCycle - 1);
  return { starts, today, result: predictNext({ starts, notes, profile: profile(patch), today }) };
}

describe("predictNext", () => {
  it("predicts a regular 28-day cycle close to 28 days with a narrow likely range", () => {
    const { starts, result } = forecast([28, 28, 28, 28, 28, 28]);
    const next = result.nextStarts[0]!;
    expect(diffDays(next.median, starts.at(-1)!.date)).toBe(28);
    expect(diffDays(next.likely.to, next.likely.from)).toBeLessThanOrEqual(3);
    expect(result.confidence).toBe("high");
    expect(result.cycle.tier).toBe("regular");
  });

  it("follows a person whose cycle is 45 days, not a built-in 28", () => {
    const { starts, result } = forecast([45, 44, 46, 45, 45]);
    expect(
      Math.abs(diffDays(result.nextStarts[0]!.median, starts.at(-1)!.date) - 45),
    ).toBeLessThanOrEqual(1);
  });

  it("follows a 21-day cycle", () => {
    const { starts, result } = forecast([21, 21, 22, 21, 20, 21]);
    expect(diffDays(result.nextStarts[0]!.median, starts.at(-1)!.date)).toBe(21);
  });

  it("leans on the profile when there is little history, and on history when there is a lot", () => {
    const few = forecast([35], 2, {
      cycle: { shortest: 24, usual: 26, longest: 30 },
      regularity: "regular",
    });
    const many = forecast([35, 35, 35, 35, 35, 35], 2, {
      cycle: { shortest: 24, usual: 26, longest: 30 },
      regularity: "regular",
    });
    const fewLength = diffDays(few.result.nextStarts[0]!.median, few.starts.at(-1)!.date);
    const manyLength = diffDays(many.result.nextStarts[0]!.median, many.starts.at(-1)!.date);
    expect(fewLength).toBeLessThan(manyLength);
    expect(manyLength).toBeGreaterThanOrEqual(33);
  });

  it("uses the profile alone when learning is off", () => {
    const { starts, result } = forecast([35, 35, 35, 35], 2, {
      cycle: { shortest: 26, usual: 28, longest: 30 },
      learning: "profile-only",
    });
    expect(diffDays(result.nextStarts[0]!.median, starts.at(-1)!.date)).toBe(28);
  });

  it("does not let one skipped log distort the prediction (27 + 35 is not 62)", () => {
    const { starts, result } = forecast([28, 29, 28, 62, 28, 29]);
    expect(diffDays(result.nextStarts[0]!.median, starts.at(-1)!.date)).toBeLessThanOrEqual(29);
    expect(result.cycle.skippedIntervals).toBe(1);
    expect(result.prompts.map((p) => p.kind)).toContain("missed-log");
  });

  it("keeps a long cycle that the person confirms is real", () => {
    const starts = startsFrom([28, 29, 28, 62, 28]);
    const flagged = classifyIntervals(starts, {}, profile()).map((i) => i.flag);
    expect(flagged).toContain("missed-log");
    const confirmed = classifyIntervals(starts, { [starts[4]!.date]: "real" }, profile()).map(
      (i) => i.flag,
    );
    expect(confirmed).not.toContain("missed-log");
    const skipped = classifyIntervals(starts, { [starts[4]!.date]: "skipped" }, profile()).map(
      (i) => i.flag,
    );
    expect(skipped).toContain("skipped");
  });

  it("puts the fertile window around ovulation 5 days before to the day itself, not a day after", () => {
    const { starts, result } = forecast([28, 28, 28, 28, 28, 28], 2, { lutealDays: 13 });
    const ovulation = result.ovulations[0]!;
    // Ovulation is 13 days before the expected start: day 15 after the last start.
    expect(diffDays(ovulation.median, starts.at(-1)!.date)).toBe(15);
    const thisCycle = result.fertile.days.filter((d) => d.date < result.nextStarts[0]!.median);
    const likely = thisCycle.filter((d) => d.level === "likely").map((d) => d.date);
    // Likely days are the five days before ovulation and the day itself: no day after it.
    expect(likely[0]).toBe(addDays(ovulation.median, -5));
    expect(likely.at(-1)).toBe(ovulation.median);
  });

  it("assumes a luteal phase near 12, not 14, when nothing is set", () => {
    const { starts, result } = forecast([28, 28, 28, 28, 28, 28]);
    expect(diffDays(result.ovulations[0]!.median, starts.at(-1)!.date)).toBe(16);
    expect(result.reasons.map((r) => r.code)).toContain("luteal-default");
  });

  it("hides the fertile window for irregular cycles and says why", () => {
    const { result } = forecast([22, 48, 30, 61, 26, 40]);
    expect(result.fertile.suppressed).toBe("irregular");
    expect(result.fertile.days).toEqual([]);
  });

  it("does not show a fertile window with no history and no stated regularity", () => {
    const { result } = forecast([]);
    expect(result.fertile.suppressed).toBe("not-enough-data");
  });

  it("widens the ranges as cycles vary more", () => {
    const steady = forecast([28, 28, 28, 28, 28, 28]).result.nextStarts[0]!;
    const loose = forecast([24, 32, 27, 33, 25, 31]).result.nextStarts[0]!;
    expect(width(loose.possible)).toBeGreaterThan(width(steady.possible));
  });

  it("marks a period as late when she says it has not started, and never calls it anything else", () => {
    const starts = startsFrom([28, 28, 28, 28, 28, 28]);
    const today = addDays(starts.at(-1)!.date, 37);
    const notes = { [addDays(starts.at(-1)!.date, 28)]: "not-started" as const };
    const result = predictNext({ starts, notes, profile: profile(), today });
    expect(result.status).toBe("late");
    expect(result.late?.days).toBe(9);
    expect(result.fertile.suppressed).toBe("late");
  });

  it("stops guessing and asks when she has been away much longer than a cycle", () => {
    const { result } = forecast([28, 28, 28, 28, 28, 28], 130);
    expect(result.assumed).toHaveLength(2);
    expect(result.status).toBe("maybe-missed");
  });

  it("updates as the cycle goes on: an early forecast moves later once the window passes", () => {
    const early = forecast([26, 30, 28, 29, 27, 30], 2).result.nextStarts[0]!;
    const later = forecast([26, 30, 28, 29, 27, 30], 31).result.nextStarts[0]!;
    expect(later.median >= early.median).toBe(true);
  });

  it("forecasts several cycles ahead with growing uncertainty", () => {
    const { result } = forecast([27, 29, 28, 30, 26, 28]);
    const widths = result.nextStarts.map((n) => diffDays(n.possible.to, n.possible.from));
    expect(result.nextStarts.length).toBeGreaterThanOrEqual(3);
    expect(widths[2]!).toBeGreaterThan(widths[0]!);
  });

  it("reaches about six months ahead, in order, and never more than the most cycles", () => {
    const { result, today } = forecast([28, 28, 29, 28, 27, 28]);
    const last = result.nextStarts.at(-1)!;
    const days = diffDays(last.median, today);
    expect(days).toBeGreaterThan(150);
    expect(days).toBeLessThan(183 + 40);
    expect(result.nextStarts.map((n) => n.cycle)).toEqual(result.nextStarts.map((_, i) => i + 1));
    const medians = result.nextStarts.map((n) => n.median);
    expect(medians).toEqual(medians.toSorted());

    const short = forecast([21, 21, 22, 21, 21, 21]).result;
    expect(short.nextStarts.length).toBeLessThanOrEqual(12);
  });

  it("widens later periods faster than a sum of independent cycles would, because the doubt about her usual length repeats", () => {
    const { result } = forecast([27, 29, 28, 30, 26, 28]);
    const widths = result.nextStarts.map((n) => diffDays(n.possible.to, n.possible.from));
    // Independent cycles would make the sixth about sqrt(6) = 2.4 times the first. Shared doubt makes it more.
    expect(widths[5]! / widths[0]!).toBeGreaterThan(2.6);
    expect(result.nextStarts[0]?.cycle).toBe(1);
  });

  it("forecasts only three periods for an irregular cycle, where the ranges stop holding further out", () => {
    const { result } = forecast([24, 33, 27, 36, 25, 31]);
    expect(result.cycle.tier).toBe("irregular");
    expect(result.nextStarts).toHaveLength(3);
  });

  it("gives a fertile window for each cycle that is certain enough, never twice for a day", () => {
    const { result } = forecast([28, 28, 29, 28, 27, 28]);
    const dates = result.fertile.days.map((d) => d.date);
    expect(new Set(dates).size).toBe(dates.length);
    expect(dates).toEqual(dates.toSorted());
    expect(result.ovulations.length).toBeGreaterThanOrEqual(2);
    const cycles = result.ovulations.map((o) => o.cycle);
    expect(cycles).toEqual(cycles.toSorted((a, b) => a - b));
  });

  it("handles the modes", () => {
    expect(forecast([28, 28, 28], 2, { mode: "pregnant" }).result.status).toBe("paused");
    const pill = forecast([28, 28, 28, 28], 2, { mode: "hormonal-contraception" }).result;
    expect(pill.nextStarts.length).toBeGreaterThan(0);
    expect(pill.fertile.suppressed).toBe("mode");
    const peri = forecast([28, 32, 27, 35, 30, 33], 2, { mode: "perimenopause" }).result;
    expect(peri.cycle.tier).not.toBe("irregular");
    expect(peri.fertile.suppressed).toBe("mode");
  });

  it("returns a no-data state with no starts", () => {
    const result = predictNext({ starts: [], notes: {}, profile: profile(), today: "2024-05-01" });
    expect(result.status).toBe("no-data");
    expect(result.nextStarts).toEqual([]);
  });

  it("estimates period length from her own periods, 3 to 7 days", () => {
    const starts = startsFrom([28, 28, 28, 28]).map((s, i) => ({
      ...s,
      periodDays: [3, 3, 4, 3, 3][i]!,
    }));
    const today = addDays(starts.at(-1)!.date, 1);
    const result = predictNext({ starts, notes: {}, profile: profile(), today });
    expect(result.period.expectedDays).toBeLessThanOrEqual(4);
    const long = starts.map((s) => ({ ...s, periodDays: 7 }));
    const longResult = predictNext({ starts: long, notes: {}, profile: profile(), today });
    expect(longResult.period.expectedDays).toBeGreaterThanOrEqual(6);
  });

  it("is deterministic and keeps probabilities valid", () => {
    const a = forecast([27, 29, 31, 26, 28, 30]).result;
    const b = forecast([27, 29, 31, 26, 28, 30]).result;
    expect(a).toEqual(b);
    for (const day of a.fertile.days) {
      expect(day.probability).toBeGreaterThan(0);
      expect(day.probability).toBeLessThanOrEqual(1.000001);
    }
  });

  it("always keeps the likely range inside the possible range, in order", () => {
    for (const lengths of [
      [28, 28, 28],
      [21, 24, 22, 23],
      [40, 45, 38, 50],
      [25, 33, 29, 41, 27],
    ]) {
      for (const n of forecast(lengths).result.nextStarts) {
        expect(n.possible.from <= n.likely.from).toBe(true);
        expect(n.likely.from <= n.median).toBe(true);
        expect(n.median <= n.likely.to).toBe(true);
        expect(n.likely.to <= n.possible.to).toBe(true);
      }
    }
  });
});

describe("phases", () => {
  it("labels bleeding days, the likely fertile days, and the coarse phase for sharing", () => {
    const { starts, result } = forecast([28, 28, 28, 28, 28, 28], 2, { lutealDays: 13 });
    const last = starts.at(-1)!.date;
    expect(phaseOn(addDays(last, 1), starts, result)).toBe("menstrual");
    expect(phaseOn(addDays(last, 14), starts, result)).toBe("fertile");
    expect(phaseOn(addDays(last, 22), starts, result)).toBe("luteal");
    expect(coarsePhaseOn(addDays(last, 25), starts, result)).toBe("premenstrual");
    expect(coarsePhaseOn(addDays(last, 14), starts, result)).toBe("between");
    expect(coarsePhaseOn(addDays(last, 1), starts, result)).toBe("menstrual");
  });
});

describe("mergeStarts", () => {
  const stored = startsFrom([28, 28, 28, 28], "2023-10-01");

  it("keeps stored starts older than the window and replaces those inside it", () => {
    const windowStart = "2024-01-15";
    const derived: StartRecord[] = [{ date: "2024-01-20", periodDays: 4 }];
    const merged = mergeStarts(stored, derived, windowStart);
    expect(merged.map((s) => s.date)).toEqual([
      "2023-10-01",
      "2023-10-29",
      "2023-11-26",
      "2023-12-24",
      "2024-01-20",
    ]);
  });

  it("drops a fake start on the window's first day that is really the tail of an older period", () => {
    const merged = mergeStarts(stored, [{ date: "2023-12-26", periodDays: 2 }], "2023-12-26");
    expect(merged.map((s) => s.date)).not.toContain("2023-12-26");
  });

  it("caps the history", () => {
    const many = startsFrom(
      Array.from({ length: 60 }, () => 28),
      "2020-01-01",
    );
    expect(mergeStarts(many, [], "2030-01-01").length).toBe(36);
  });

  it("calls no day likely when her cycles vary and no day reaches 50%", () => {
    const starts = [
      { date: "2026-09-10", periodDays: 5 },
      { date: "2026-10-08", periodDays: 5 },
      { date: "2026-11-05", periodDays: 5 },
    ];
    // Late in the cycle, after this cycle's window has passed, only the next one is left to show.
    const result = predictNext({
      starts,
      notes: {},
      profile: { ...defaultProfile(), regularity: "varies" },
      today: "2026-11-28",
    });
    const days = result.fertile.days;
    expect(days.length).toBeGreaterThan(0);
    expect(Math.max(...days.map((d) => d.probability))).toBeLessThan(0.5);
    // The label must follow the chance. A day under 50% is never promoted to "likely" to look more certain.
    expect(days.every((d) => d.level === "possible")).toBe(true);
  });
});
