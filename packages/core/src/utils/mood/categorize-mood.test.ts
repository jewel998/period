import { describe, expect, it } from "vitest";

import type { EmotionTag, MoodLog } from "../../types/mood.ts";
import { categorizeMood } from "./categorize-mood.ts";

const log = (patch: Partial<MoodLog> = {}): MoodLog => ({ date: "2026-01-01", score: 3, ...patch });

describe("categorizeMood: tags", () => {
  it("maps each tag to its category", () => {
    const expected: Record<EmotionTag, string> = {
      irritable: "irritable",
      angry: "irritable",
      sad: "low",
      anxious: "low",
      tired: "low",
      overwhelmed: "low",
      energetic: "energetic",
      happy: "happy",
      content: "happy",
      calm: "calm",
    };
    for (const [tag, category] of Object.entries(expected)) {
      expect(categorizeMood(log({ emotions: [tag as EmotionTag] }))).toBe(category);
    }
  });

  it("resolves several tags by priority: irritable, then low, then energetic, then happy, then calm", () => {
    expect(categorizeMood(log({ emotions: ["calm", "irritable"] }))).toBe("irritable");
    expect(categorizeMood(log({ emotions: ["happy", "sad"] }))).toBe("low");
    expect(categorizeMood(log({ emotions: ["calm", "energetic"] }))).toBe("energetic");
    expect(categorizeMood(log({ emotions: ["calm", "content"] }))).toBe("happy");
    expect(categorizeMood(log({ emotions: ["content", "irritable", "tired"] }))).toBe("irritable");
  });

  it("ignores an empty tag list and falls back to the score", () => {
    expect(categorizeMood(log({ score: 4, emotions: [] }))).toBe("happy");
  });
});

describe("categorizeMood: score, with no tags", () => {
  it("reads 1 and 2 as low, 3 as calm, 4 as happy", () => {
    expect(categorizeMood(log({ score: 1 }))).toBe("low");
    expect(categorizeMood(log({ score: 2 }))).toBe("low");
    expect(categorizeMood(log({ score: 3 }))).toBe("calm");
    expect(categorizeMood(log({ score: 4 }))).toBe("happy");
  });

  it("reads 5 as happy unless energy is 4 or more, when it reads as energetic", () => {
    expect(categorizeMood(log({ score: 5 }))).toBe("happy");
    expect(categorizeMood(log({ score: 5, energy: 1 }))).toBe("happy");
    expect(categorizeMood(log({ score: 5, energy: 3 }))).toBe("happy");
    expect(categorizeMood(log({ score: 5, energy: 4 }))).toBe("energetic");
    expect(categorizeMood(log({ score: 5, energy: 5 }))).toBe("energetic");
  });

  it("energy only matters at the top score: a 4 with high energy still reads as happy", () => {
    expect(categorizeMood(log({ score: 4, energy: 5 }))).toBe("happy");
  });
});

describe("categorizeMood: determinism", () => {
  it("gives the same category for the same log every time", () => {
    const entry = log({ score: 5, energy: 4, emotions: ["calm"] });
    expect(categorizeMood(entry)).toBe(categorizeMood(entry));
    expect(categorizeMood(entry)).toBe("calm");
  });
});
