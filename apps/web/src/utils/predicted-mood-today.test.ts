import type { DayEntry } from "@period/core/types/day-entry";
import type { MoodLog } from "@period/core/types/mood";
import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { detectPeriodStarts } from "@period/core/utils/cycle/detect-period-starts";
import { predictNext } from "@period/core/utils/cycle/predict-next";
import { addDays } from "@period/core/utils/date/local-date";
import { describe, expect, it } from "vitest";

import { predictedMoodToday } from "./predicted-mood-today.ts";

const cycle = { ...defaultProfile(), regularity: "regular" as const };
const FIRST_START = "2026-04-01";

/** Seven cycles of 28 days, five days of bleeding each, the last one still open. */
function history(moodsOn: (start: string) => MoodLog[]) {
  const starts = Array.from({ length: 7 }, (_, i) => addDays(FIRST_START, i * 28));
  const days: DayEntry[] = starts.flatMap((start) =>
    Array.from({ length: 5 }, (_, i) => ({ date: addDays(start, i), flow: "medium" as const })),
  );
  const moods = starts.slice(0, 6).flatMap(moodsOn);
  return { starts, days, moods, last: starts.at(-1)! };
}

function forecastFor(days: DayEntry[], today: string) {
  const starts = detectPeriodStarts(days, cycle, today);
  return predictNext({ starts, notes: {}, profile: cycle, today });
}

describe("predictedMoodToday", () => {
  it("leans towards the mood she logged on the same part of earlier cycles", () => {
    const { days, moods, last } = history((start) =>
      [0, 1, 2].map((i) => ({ date: addDays(start, i), score: 2 })),
    );
    const today = addDays(last, 1);
    const predicted = predictedMoodToday({
      cycle,
      forecast: forecastFor(days, today),
      days,
      moods,
      today,
    });
    expect(predicted?.category).toBe("low");
    expect(predicted?.confidence).toBe("high");
    expect(predicted?.reasons[0]?.params.cycles).toBeGreaterThanOrEqual(3);
  });

  it("gives nothing when the logs do not meet the evidence rule", () => {
    const { days, last } = history(() => []);
    const today = addDays(last, 1);
    expect(
      predictedMoodToday({ cycle, forecast: forecastFor(days, today), days, moods: [], today }),
    ).toBeUndefined();
  });

  it("gives nothing without a cycle profile or a forecast", () => {
    const { days, last } = history(() => []);
    const today = addDays(last, 1);
    expect(
      predictedMoodToday({
        cycle: null,
        forecast: forecastFor(days, today),
        days,
        moods: [],
        today,
      }),
    ).toBeUndefined();
    expect(predictedMoodToday({ cycle, forecast: null, days, moods: [], today })).toBeUndefined();
  });
});
