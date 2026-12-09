import { describe, expect, it } from "vitest";

import { MONO_THEME_ID } from "../../constants/theme.ts";
import type { PredictedMood } from "../../types/mood.ts";
import type { DecideThemeInput, ThemePrefs } from "../../types/theme.ts";
import { decideTheme } from "./decide-theme.ts";

const MOOD_MAP: ThemePrefs["moodMap"] = {
  happy: "sunset",
  calm: "lavender",
  energetic: "ocean",
  low: "forest",
  irritable: "rose",
};

function input(patch: Partial<DecideThemeInput> = {}): DecideThemeInput {
  return {
    prefs: { adaptive: "logged+predicted", baseThemeId: "lavender", moodMap: MOOD_MAP },
    discreet: false,
    overrideToday: false,
    today: "2026-01-01",
    ...patch,
  };
}

const predicted = (
  confidence: PredictedMood["confidence"],
  category: PredictedMood["category"] = "happy",
): PredictedMood => ({
  category,
  confidence,
  reasons: [{ code: "evidence", params: { cycles: 5, entries: 10, cycleDay: 3 } }],
});

describe("decideTheme: the six rules, in priority order", () => {
  it("1. discreet mode always wins, even with an override, a log and a prediction set", () => {
    const decision = decideTheme(
      input({
        discreet: true,
        overrideToday: true,
        loggedToday: "irritable",
        predicted: predicted("high"),
      }),
    );
    expect(decision).toEqual({ themeId: MONO_THEME_ID, reason: "discreet" });
  });

  it("2. the override beats adaptive-off, a log and a prediction", () => {
    const decision = decideTheme(
      input({ overrideToday: true, loggedToday: "irritable", predicted: predicted("high") }),
    );
    expect(decision).toEqual({ themeId: "lavender", reason: "override" });
  });

  it("3. adaptive off beats a log and a prediction", () => {
    const decision = decideTheme(
      input({
        prefs: { adaptive: "off", baseThemeId: "lavender", moodMap: MOOD_MAP },
        loggedToday: "irritable",
        predicted: predicted("high"),
      }),
    );
    expect(decision).toEqual({ themeId: "lavender", reason: "off" });
  });

  it("4. a logged mood wins even in 'logged' mode (not just 'logged+predicted'), and beats a prediction", () => {
    const decision = decideTheme(
      input({
        prefs: { adaptive: "logged", baseThemeId: "lavender", moodMap: MOOD_MAP },
        loggedToday: "irritable",
        predicted: predicted("high", "calm"),
      }),
    );
    expect(decision).toEqual({ themeId: "rose", reason: "logged" });
  });

  it("5. a medium or high confidence prediction is used when adaptive is logged+predicted", () => {
    expect(decideTheme(input({ predicted: predicted("medium") }))).toEqual({
      themeId: "sunset",
      reason: "predicted",
      confidence: "medium",
    });
    expect(decideTheme(input({ predicted: predicted("high") }))).toEqual({
      themeId: "sunset",
      reason: "predicted",
      confidence: "high",
    });
  });

  it("6. otherwise, the base palette: nothing logged, nothing predicted", () => {
    expect(decideTheme(input())).toEqual({ themeId: "lavender", reason: "base" });
  });
});

describe("decideTheme: edge cases", () => {
  it("a low-confidence prediction never changes the theme", () => {
    expect(decideTheme(input({ predicted: predicted("low") }))).toEqual({
      themeId: "lavender",
      reason: "base",
    });
  });

  it("a prediction is ignored in 'logged' mode, even with high confidence", () => {
    const decision = decideTheme(
      input({
        prefs: { adaptive: "logged", baseThemeId: "lavender", moodMap: MOOD_MAP },
        predicted: predicted("high"),
      }),
    );
    expect(decision).toEqual({ themeId: "lavender", reason: "base" });
  });

  it("no more than one predicted change a day without a log: a locked prediction is kept even if the fresh prediction differs", () => {
    const first = decideTheme(input({ predicted: predicted("high", "happy") }));
    const second = decideTheme(
      input({
        predicted: predicted("high", "irritable"),
        previous: { date: "2026-01-01", decision: first },
      }),
    );
    expect(second).toEqual(first);
  });

  it("a new day's prediction is free to differ from a previous day's locked prediction", () => {
    const yesterday = decideTheme(input({ predicted: predicted("high", "happy") }));
    const today = decideTheme(
      input({
        today: "2026-01-02",
        predicted: predicted("high", "irritable"),
        previous: { date: "2026-01-01", decision: yesterday },
      }),
    );
    expect(today).toEqual({ themeId: "rose", reason: "predicted", confidence: "high" });
  });

  it("a log on top of a locked prediction still wins, same day", () => {
    const predictedDecision = decideTheme(input({ predicted: predicted("high", "happy") }));
    const decision = decideTheme(
      input({
        loggedToday: "irritable",
        predicted: predicted("high", "happy"),
        previous: { date: "2026-01-01", decision: predictedDecision },
      }),
    );
    expect(decision).toEqual({ themeId: "rose", reason: "logged" });
  });

  it("a locked base or logged decision from earlier the same day does not force the base palette", () => {
    const base = decideTheme(input());
    const decision = decideTheme(
      input({ predicted: predicted("high"), previous: { date: "2026-01-01", decision: base } }),
    );
    expect(decision).toEqual({ themeId: "sunset", reason: "predicted", confidence: "high" });
  });
});

describe("decideTheme: determinism", () => {
  it("gives the same decision for the same input every time", () => {
    const i = input({ predicted: predicted("medium") });
    expect(decideTheme(i)).toEqual(decideTheme(i));
  });
});
