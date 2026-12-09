import { describe, expect, it } from "vitest";

import { MOOD_CATEGORIES } from "../../constants/avatars.ts";
import { MOOD_PHASES } from "../../constants/mood.ts";
import type { MoodPhase, MoodProfile, PhaseMoodStats } from "../../types/mood.ts";
import type { MoodCategory } from "../../types/profile.ts";
import { predictMood } from "./predict-mood.ts";

function stats(
  share: Partial<Record<MoodCategory, number>>,
  cycles: number,
  entries: number,
): PhaseMoodStats {
  const full = Object.fromEntries(MOOD_CATEGORIES.map((c) => [c, 0])) as Record<
    MoodCategory,
    number
  >;
  return { share: { ...full, ...share }, cycles, entries };
}

/** A profile with every phase empty, except `phase`, which gets `bucket`. */
function profileWith(phase: MoodPhase, bucket: PhaseMoodStats): MoodProfile {
  const empty = Object.fromEntries(MOOD_PHASES.map((p) => [p, stats({}, 0, 0)])) as MoodProfile;
  return { ...empty, [phase]: bucket };
}

describe("predictMood: evidence rule", () => {
  it("is null with fewer than 3 cycles, even with plenty of entries", () => {
    const profile = profileWith("fertile", stats({ happy: 1 }, 2, 20));
    expect(predictMood(profile, "fertile", 10)).toBeNull();
  });

  it("is null with fewer than 8 entries, even with plenty of cycles", () => {
    const profile = profileWith("fertile", stats({ happy: 1 }, 6, 6));
    expect(predictMood(profile, "fertile", 10)).toBeNull();
  });

  it("is null for a phase with no evidence at all", () => {
    const profile = profileWith("fertile", stats({ happy: 1 }, 6, 20));
    expect(predictMood(profile, "late-luteal", 10)).toBeNull();
  });

  it("predicts once the evidence rule is exactly met", () => {
    const profile = profileWith("fertile", stats({ low: 1 }, 3, 8));
    expect(predictMood(profile, "fertile", 10)?.category).toBe("low");
  });
});

describe("predictMood: confidence", () => {
  it("is high with 6 or more cycles and the leading category at 60% or more", () => {
    const profile = profileWith("menstrual", stats({ low: 0.65, calm: 0.35 }, 6, 20));
    expect(predictMood(profile, "menstrual", 1)?.confidence).toBe("high");
  });

  it("is medium with 6 or more cycles but under 60%", () => {
    const profile = profileWith("menstrual", stats({ low: 0.5, calm: 0.5 }, 6, 20));
    expect(predictMood(profile, "menstrual", 1)?.confidence).toBe("medium");
  });

  it("is medium with only 3 cycles but 45% or more", () => {
    const profile = profileWith("menstrual", stats({ low: 0.45, calm: 0.55 }, 3, 8));
    expect(predictMood(profile, "menstrual", 1)?.confidence).toBe("medium");
  });

  it("is low under 45%, however many cycles", () => {
    const profile = profileWith("menstrual", stats({ low: 0.4, calm: 0.3, happy: 0.3 }, 6, 20));
    expect(predictMood(profile, "menstrual", 1)?.confidence).toBe("low");
  });
});

describe("predictMood: result", () => {
  it("picks the leading category and reports the evidence, including cycleDay for transparency", () => {
    const profile = profileWith("early-luteal", stats({ irritable: 0.7, calm: 0.3 }, 5, 12));
    const result = predictMood(profile, "early-luteal", 24);
    expect(result).toEqual({
      category: "irritable",
      confidence: "medium",
      reasons: [{ code: "evidence", params: { cycles: 5, entries: 12, cycleDay: 24 } }],
    });
  });

  it("breaks a tie by MOOD_CATEGORIES' order: happy (first) over calm", () => {
    const profile = profileWith("follicular", stats({ happy: 0.5, calm: 0.5 }, 6, 20));
    expect(predictMood(profile, "follicular", 1)?.category).toBe("happy");
  });

  it("is deterministic", () => {
    const profile = profileWith("fertile", stats({ energetic: 1 }, 4, 10));
    expect(predictMood(profile, "fertile", 15)).toEqual(predictMood(profile, "fertile", 15));
  });
});
