import { describe, expect, it } from "vitest";

import { createMoodStore, MOODS_KEY } from "./create-mood-store.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

describe("the mood store", () => {
  it("starts empty, and ignores damaged storage", () => {
    expect(createMoodStore(fakeStorage()).getState().logs).toEqual([]);
    expect(createMoodStore(fakeStorage({ [MOODS_KEY]: "{not json" })).getState().logs).toEqual([]);
  });

  it("saves a day's mood, replaces it when she picks again, and keeps days in order", () => {
    const storage = fakeStorage();
    const store = createMoodStore(storage);
    store.getState().logMood("2026-12-09", "happy");
    store.getState().logMood("2026-12-08", "low");
    store.getState().logMood("2026-12-09", "irritable");
    expect(store.getState().logs.map((l) => l.date)).toEqual(["2026-12-08", "2026-12-09"]);
    expect(store.getState().logs[1]?.emotions).toEqual(["irritable"]);
    // A new store over the same storage reads the same logs back.
    expect(createMoodStore(storage).getState().logs).toEqual(store.getState().logs);
  });

  it("takes a day's mood back", () => {
    const store = createMoodStore(fakeStorage());
    store.getState().logMood("2026-12-09", "calm");
    store.getState().clearMood("2026-12-09");
    expect(store.getState().logs).toEqual([]);
  });
});

describe("adding moods from outside", () => {
  it("adds only days with no mood, and says how many", () => {
    const store = createMoodStore(fakeStorage());
    store.getState().logMood("2026-12-02", "happy");
    const added = store.getState().addMissingLogs([
      { date: "2026-12-02", score: 1 },
      { date: "2026-12-01", score: 4 },
    ]);
    expect(added).toBe(1);
    expect(store.getState().logs.map((l) => l.date)).toEqual(["2026-12-01", "2026-12-02"]);
    expect(store.getState().logs[1]?.score).not.toBe(1);
  });
});
