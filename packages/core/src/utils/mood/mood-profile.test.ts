import { describe, expect, it } from "vitest";

import { MOOD_CATEGORIES } from "../../constants/avatars.ts";
import { MOOD_PHASES } from "../../constants/mood.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { MoodLog } from "../../types/mood.ts";
import { addDays } from "../date/local-date.ts";
import { buildMoodProfile } from "./mood-profile.ts";

const profile: Pick<CycleProfile, "period" | "lutealDays"> = {
  period: { shortest: 3, usual: 5, longest: 8 },
  lutealDays: null,
};

/** 28-day cycles, 5-day periods, starting from `first`, `count` starts in all. */
function startsFrom(count: number, first = "2025-01-01"): StartRecord[] {
  const out: StartRecord[] = [{ date: first, periodDays: 5 }];
  while (out.length < count) out.push({ date: addDays(out.at(-1)!.date, 28), periodDays: 5 });
  return out;
}

const moodLog = (date: string, category: (typeof MOOD_CATEGORIES)[number]): MoodLog => ({
  date,
  score: 3,
  emotions: [category === "low" ? "sad" : category === "happy" ? "happy" : category],
});

describe("buildMoodProfile", () => {
  it("returns an all-zero, zero-share bucket for every phase with no logs", () => {
    const empty = buildMoodProfile([], startsFrom(2), profile);
    for (const phase of MOOD_PHASES) {
      expect(empty[phase]).toEqual({
        cycles: 0,
        entries: 0,
        share: Object.fromEntries(MOOD_CATEGORIES.map((c) => [c, 0])),
      });
    }
  });

  it("sorts a logged day into the phase it actually fell in", () => {
    const starts = startsFrom(2); // one completed cycle: 2025-01-01 to 2025-01-29
    const result = buildMoodProfile([moodLog("2025-01-01", "irritable")], starts, profile);
    expect(result.menstrual.entries).toBe(1);
    expect(result.menstrual.share.irritable).toBe(1);
    expect(result.follicular.entries).toBe(0);
  });

  it("does not count a log in the open cycle since the last actual start", () => {
    const starts = startsFrom(2);
    const open = addDays(starts.at(-1)!.date, 2);
    const result = buildMoodProfile([moodLog(open, "happy")], starts, profile);
    expect(result.menstrual.entries).toBe(0);
  });

  it("does not count a log older than the last HISTORY_CYCLES cycles", () => {
    const starts = startsFrom(9); // 8 completed cycles; only the most recent 6 count
    const oldest = starts[0]!.date; // inside the oldest (8th-back) completed cycle
    const result = buildMoodProfile([moodLog(oldest, "calm")], starts, profile);
    for (const phase of MOOD_PHASES) expect(result[phase].entries).toBe(0);
  });

  it("counts distinct cycles contributing to a phase, for the evidence rule", () => {
    const starts = startsFrom(3); // two completed cycles
    const result = buildMoodProfile(
      [moodLog(starts[0]!.date, "calm"), moodLog(starts[1]!.date, "calm")],
      starts,
      profile,
    );
    expect(result.menstrual.entries).toBe(2);
    expect(result.menstrual.cycles).toBe(2);
  });

  it("weighs the most recent cycle more than an older one, with a 3-cycle half-life", () => {
    const starts = startsFrom(3); // two completed cycles: index 1 (older), index 0 (most recent)
    const result = buildMoodProfile(
      [moodLog(starts[0]!.date, "low"), moodLog(starts[1]!.date, "happy")],
      starts,
      profile,
    );
    expect(result.menstrual.share.happy).toBeGreaterThan(result.menstrual.share.low);
    expect(result.menstrual.share.happy + result.menstrual.share.low).toBeCloseTo(1, 9);
    const expectedHappyShare = 1 / (1 + 2 ** (-1 / 3));
    expect(result.menstrual.share.happy).toBeCloseTo(expectedHappyShare, 9);
  });

  it("is deterministic", () => {
    const starts = startsFrom(3);
    const days = [moodLog(starts[0]!.date, "calm"), moodLog(starts[1]!.date, "energetic")];
    expect(buildMoodProfile(days, starts, profile)).toEqual(
      buildMoodProfile(days, starts, profile),
    );
  });
});
